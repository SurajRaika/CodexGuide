// src/worker.js

importScripts("https://cdn.jsdelivr.net/pyodide/v0.23.4/full/pyodide.js");

let pyodide = null;

// The JS function exposed to Python
function pyOutputCallback(text) {
    // Post a message back to the main thread with the output type
    self.postMessage({ type: "output", message: text });
}

self.onmessage = async (event) => {
    const { type, code } = event.data;

    if (type === "init") {
        try {
            self.postMessage({ type: "status", message: "Loading Pyodide..." });
            pyodide = await loadPyodide();

            // 1. Expose the JS callback to Python's global scope
            pyodide.globals.set("pyOutputCallback", pyOutputCallback);

            // 2. Redirect Python's stdout and stderr
            await pyodide.runPythonAsync(`
                import sys
                import io

                # Custom class to redirect Python output to JavaScript
                class PyOutputWriter(io.TextIOBase):
                    def __init__(self, output_func):
                        self._output_func = output_func
                        
                    def write(self, text):
                        # Ensure we don't send empty strings/just newlines
                        if text.strip() or text == '\\n':
                            # Call the exposed JS function
                            self._output_func(text)
                        return len(text)
                    
                    def flush(self):
                        pass

                # Set the custom writer for standard output and error
                sys.stdout = PyOutputWriter(pyOutputCallback)
                sys.stderr = PyOutputWriter(pyOutputCallback)
            `);
            
            self.postMessage({ type: "status", message: "Pyodide ready!" });
            self.postMessage({ type: "ready" });
        } catch (error) {
            self.postMessage({ type: "error", error: "Failed to load Pyodide: " + error.message });
        }
    }

    if (type === "run" && pyodide) {
        try {
            // Clear status/old output on run
            self.postMessage({ type: "status", message: "--- EXECUTION STARTED ---" });
            
            // Running the code is now just an execution, print() calls are handled by redirection
            await pyodide.runPythonAsync(code);
            
            // Post a final message if no exception occurred
            self.postMessage({ type: "status", message: "--- EXECUTION FINISHED ---" });
            
            // NOTE: We no longer rely on the runPythonAsync return value for output.
       } catch (error) {
  const tb = error?.message ?? String(error);

  // Regex for: File "<exec>", line {number}, in <module>
  // - \s* allows for variable whitespace
  // - 'g' finds all occurrences (if there are multiple frames)
  const regex = /File "<exec>",\s*line\s*(\d+)/g;

  // Use matchAll to gather all matches (works in modern browsers)
  const matches = [...tb.matchAll(regex)].map(m => parseInt(m[1], 10));

  if (matches.length) {
    // Example: [1] or [1, 42] if multiple frames
    self.postMessage({
      type: "lint",
      message: {
        lines: matches,          // array of 1-based line numbers
        primary: matches[0],     // first match (most relevant)
        raw: tb
      }
    });
  } else {
    self.postMessage({ type: "lint", message: { lines: [], raw: tb, info: "no <exec> matches" }});
  }

  // keep existing output posting
  self.postMessage({ type: "output", message: `\n!!! Python Error !!!\n${tb}` });
  self.postMessage({ type: "status", message: "--- EXECUTION FAILED ---" });
}
    } else if (type === "run" && !pyodide) {
        self.postMessage({ type: "error", error: "Pyodide not initialized yet" });
    }
};