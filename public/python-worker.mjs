import { loadPyodide } from './python/pyodide.mjs'

const ready = loadPyodide({ indexURL: new URL('./python/', import.meta.url).href })

self.onmessage = async ({ data }) => {
  let globals
  let outLength = 0
  let truncated = false
  const stream = (type, line) => {
    if (outLength < 18000) {
      self.postMessage({ type, text: line.slice(0, 18000 - outLength) + '\n' })
      outLength += line.length + 1
    } else if (!truncated) {
      truncated = true
      self.postMessage({ type, text:'[Output limit reached]\n' })
    }
  }
  try {
    const py = await ready
    self.postMessage({type:'ready'})
    py.setStdout({ batched: line => stream('stdout', line) })
    py.setStderr({ batched: line => stream('stderr', line) })
    const input = data.stdin ? data.stdin.replace(/\r\n/g,'\n').replace(/\n$/,'').split('\n') : []
    py.setStdin({ stdin: () => input.shift() })
    await py.loadPackagesFromImports(data.code, {
      messageCallback: () => {},
      errorCallback: message => stream('stderr', message),
    })
    globals = py.toPy({ __name__: '__main__' })
    const result = await py.runPythonAsync(data.code, {globals, filename:'student.py'})
    result?.destroy?.()
    self.postMessage({type:'done'})
  } catch (error) {
    self.postMessage({type:'error',text:String(error.message || error)})
  } finally {
    globals?.destroy()
  }
}
