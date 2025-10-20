import { autocompletion, snippetCompletion, completeFromList } from "@codemirror/autocomplete";

const customPythonSnippets = [
  snippetCompletion("print(${1})", {
    label: "print",
    type: "function",
    detail: "",
    info: "Print without quotes"
  }),
  snippetCompletion('print("${1}")', {
    label: "print_str",
    type: "function",
    detail: "",
    info: "Print with quotes"
  }),
  snippetCompletion("print(${1}, end='${2:\\n}', sep='${3: }')", {
    label: "print_advanced",
    type: "function",
    detail: "",
    info: "Print with end and sep parameters"
  }),
  snippetCompletion("for ${1:i} in range(${2:10}):\n\t${3}", {
    label: "for_range",
    type: "keyword",
    detail: ""
  }),
  snippetCompletion("while ${1:condition}:\n\t${2:pass}", {
    label: "while_loop",
    type: "keyword",
    detail: ""
  }),
  snippetCompletion("def ${1:function_name}(${2}):\n\t${3:pass}", {
    label: "def_func",
    type: "keyword",
    detail: ""
  }),
  snippetCompletion("return ${1}", {
    label: "return",
    type: "keyword",
    detail: ""
  }),
  snippetCompletion("if ${1:condition}:\n\t${2:pass}", {
    label: "if_stmt",
    type: "keyword",
    detail: ""
  }),
  snippetCompletion("elif ${1:condition}:\n\t${2:pass}", {
    label: "elif_stmt",
    type: "keyword",
    detail: ""
  }),
  snippetCompletion("else:\n\t${1:pass}", {
    label: "else_stmt",
    type: "keyword",
    detail: ""
  }),
  snippetCompletion("try:\n\t${1:pass}\nexcept ${2:Exception} as ${3:e}:\n\t${4:pass}", {
    label: "try_except",
    type: "keyword",
    detail: ""
  }),
  snippetCompletion("with ${1:open('${2:file}', '${3:r}')} as ${4:f}:\n\t${5:pass}", {
    label: "with_open",
    type: "keyword",
    detail: ""
  }),
  snippetCompletion("class ${1:ClassName}:\n\tdef __init__(self${2}):\n\t\t${3:pass}", {
    label: "class_def",
    type: "keyword",
    detail: ""
  }),
  snippetCompletion("import ${1:module}", {
    label: "import",
    type: "keyword",
    detail: ""
  }),
  snippetCompletion("from ${1:module} import ${2:item}", {
    label: "from_import",
    type: "keyword",
    detail: ""
  }),
  snippetCompletion("lambda ${1:args}: ${2:expression}", {
    label: "lambda",
    type: "function",
    detail: ""
  }),
];


export default customPythonSnippets;