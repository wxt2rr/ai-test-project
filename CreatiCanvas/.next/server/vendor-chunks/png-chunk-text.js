/*
 * ATTENTION: An "eval-source-map" devtool has been used.
 * This devtool is neither made for production nor for readable output files.
 * It uses "eval()" calls to create a separate source file with attached SourceMaps in the browser devtools.
 * If you are trying to read the output file, select a different devtool (https://webpack.js.org/configuration/devtool/)
 * or disable the default devtool with "devtool: false".
 * If you are looking for production-ready output files, see mode: "production" (https://webpack.js.org/configuration/mode/).
 */
exports.id = "vendor-chunks/png-chunk-text";
exports.ids = ["vendor-chunks/png-chunk-text"];
exports.modules = {

/***/ "(ssr)/./node_modules/png-chunk-text/decode.js":
/*!***********************************************!*\
  !*** ./node_modules/png-chunk-text/decode.js ***!
  \***********************************************/
/***/ ((module) => {

eval("module.exports = decode\n\nfunction decode (data) {\n  if (data.data && data.name) {\n    data = data.data\n  }\n\n  var naming = true\n  var text = ''\n  var name = ''\n\n  for (var i = 0; i < data.length; i++) {\n    var code = data[i]\n\n    if (naming) {\n      if (code) {\n        name += String.fromCharCode(code)\n      } else {\n        naming = false\n      }\n    } else {\n      if (code) {\n        text += String.fromCharCode(code)\n      } else {\n        throw new Error('Invalid NULL character found. 0x00 character is not permitted in tEXt content')\n      }\n    }\n  }\n\n  return {\n    keyword: name,\n    text: text\n  }\n}\n//# sourceURL=[module]\n//# sourceMappingURL=data:application/json;charset=utf-8;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiKHNzcikvLi9ub2RlX21vZHVsZXMvcG5nLWNodW5rLXRleHQvZGVjb2RlLmpzIiwibWFwcGluZ3MiOiJBQUFBOztBQUVBO0FBQ0E7QUFDQTtBQUNBOztBQUVBO0FBQ0E7QUFDQTs7QUFFQSxrQkFBa0IsaUJBQWlCO0FBQ25DOztBQUVBO0FBQ0E7QUFDQTtBQUNBLFFBQVE7QUFDUjtBQUNBO0FBQ0EsTUFBTTtBQUNOO0FBQ0E7QUFDQSxRQUFRO0FBQ1I7QUFDQTtBQUNBO0FBQ0E7O0FBRUE7QUFDQTtBQUNBO0FBQ0E7QUFDQSIsInNvdXJjZXMiOlsiL1VzZXJzL3dhbmd4dC9teXNwYWNlL0NyZWF0aUNhbnZhcy9ub2RlX21vZHVsZXMvcG5nLWNodW5rLXRleHQvZGVjb2RlLmpzIl0sInNvdXJjZXNDb250ZW50IjpbIm1vZHVsZS5leHBvcnRzID0gZGVjb2RlXG5cbmZ1bmN0aW9uIGRlY29kZSAoZGF0YSkge1xuICBpZiAoZGF0YS5kYXRhICYmIGRhdGEubmFtZSkge1xuICAgIGRhdGEgPSBkYXRhLmRhdGFcbiAgfVxuXG4gIHZhciBuYW1pbmcgPSB0cnVlXG4gIHZhciB0ZXh0ID0gJydcbiAgdmFyIG5hbWUgPSAnJ1xuXG4gIGZvciAodmFyIGkgPSAwOyBpIDwgZGF0YS5sZW5ndGg7IGkrKykge1xuICAgIHZhciBjb2RlID0gZGF0YVtpXVxuXG4gICAgaWYgKG5hbWluZykge1xuICAgICAgaWYgKGNvZGUpIHtcbiAgICAgICAgbmFtZSArPSBTdHJpbmcuZnJvbUNoYXJDb2RlKGNvZGUpXG4gICAgICB9IGVsc2Uge1xuICAgICAgICBuYW1pbmcgPSBmYWxzZVxuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICBpZiAoY29kZSkge1xuICAgICAgICB0ZXh0ICs9IFN0cmluZy5mcm9tQ2hhckNvZGUoY29kZSlcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRocm93IG5ldyBFcnJvcignSW52YWxpZCBOVUxMIGNoYXJhY3RlciBmb3VuZC4gMHgwMCBjaGFyYWN0ZXIgaXMgbm90IHBlcm1pdHRlZCBpbiB0RVh0IGNvbnRlbnQnKVxuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHJldHVybiB7XG4gICAga2V5d29yZDogbmFtZSxcbiAgICB0ZXh0OiB0ZXh0XG4gIH1cbn1cbiJdLCJuYW1lcyI6W10sImlnbm9yZUxpc3QiOlswXSwic291cmNlUm9vdCI6IiJ9\n//# sourceURL=webpack-internal:///(ssr)/./node_modules/png-chunk-text/decode.js\n");

/***/ }),

/***/ "(ssr)/./node_modules/png-chunk-text/encode.js":
/*!***********************************************!*\
  !*** ./node_modules/png-chunk-text/encode.js ***!
  \***********************************************/
/***/ ((module) => {

eval("module.exports = encode\n\nfunction encode (keyword, content) {\n  keyword = String(keyword)\n  content = String(content)\n\n  if (!/^[\\x00-\\xFF]+$/.test(keyword) || !/^[\\x00-\\xFF]+$/.test(content)) {\n    throw new Error('Only Latin-1 characters are permitted in PNG tEXt chunks. You might want to consider base64 encoding and/or zEXt compression')\n  }\n\n  if (keyword.length >= 80) {\n    throw new Error('Keyword \"' + keyword + '\" is longer than the 79-character limit imposed by the PNG specification')\n  }\n\n  var totalSize = keyword.length + content.length + 1\n  var output = new Uint8Array(totalSize)\n  var idx = 0\n  var code\n\n  for (var i = 0; i < keyword.length; i++) {\n    if (!(code = keyword.charCodeAt(i))) {\n      throw new Error('0x00 character is not permitted in tEXt keywords')\n    }\n\n    output[idx++] = code\n  }\n\n  output[idx++] = 0\n\n  for (var j = 0; j < content.length; j++) {\n    if (!(code = content.charCodeAt(j))) {\n      throw new Error('0x00 character is not permitted in tEXt content')\n    }\n\n    output[idx++] = code\n  }\n\n  return {\n    name: 'tEXt',\n    data: output\n  }\n}\n//# sourceURL=[module]\n//# sourceMappingURL=data:application/json;charset=utf-8;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiKHNzcikvLi9ub2RlX21vZHVsZXMvcG5nLWNodW5rLXRleHQvZW5jb2RlLmpzIiwibWFwcGluZ3MiOiJBQUFBOztBQUVBO0FBQ0E7QUFDQTs7QUFFQTtBQUNBO0FBQ0E7O0FBRUE7QUFDQTtBQUNBOztBQUVBO0FBQ0E7QUFDQTtBQUNBOztBQUVBLGtCQUFrQixvQkFBb0I7QUFDdEM7QUFDQTtBQUNBOztBQUVBO0FBQ0E7O0FBRUE7O0FBRUEsa0JBQWtCLG9CQUFvQjtBQUN0QztBQUNBO0FBQ0E7O0FBRUE7QUFDQTs7QUFFQTtBQUNBO0FBQ0E7QUFDQTtBQUNBIiwic291cmNlcyI6WyIvVXNlcnMvd2FuZ3h0L215c3BhY2UvQ3JlYXRpQ2FudmFzL25vZGVfbW9kdWxlcy9wbmctY2h1bmstdGV4dC9lbmNvZGUuanMiXSwic291cmNlc0NvbnRlbnQiOlsibW9kdWxlLmV4cG9ydHMgPSBlbmNvZGVcblxuZnVuY3Rpb24gZW5jb2RlIChrZXl3b3JkLCBjb250ZW50KSB7XG4gIGtleXdvcmQgPSBTdHJpbmcoa2V5d29yZClcbiAgY29udGVudCA9IFN0cmluZyhjb250ZW50KVxuXG4gIGlmICghL15bXFx4MDAtXFx4RkZdKyQvLnRlc3Qoa2V5d29yZCkgfHwgIS9eW1xceDAwLVxceEZGXSskLy50ZXN0KGNvbnRlbnQpKSB7XG4gICAgdGhyb3cgbmV3IEVycm9yKCdPbmx5IExhdGluLTEgY2hhcmFjdGVycyBhcmUgcGVybWl0dGVkIGluIFBORyB0RVh0IGNodW5rcy4gWW91IG1pZ2h0IHdhbnQgdG8gY29uc2lkZXIgYmFzZTY0IGVuY29kaW5nIGFuZC9vciB6RVh0IGNvbXByZXNzaW9uJylcbiAgfVxuXG4gIGlmIChrZXl3b3JkLmxlbmd0aCA+PSA4MCkge1xuICAgIHRocm93IG5ldyBFcnJvcignS2V5d29yZCBcIicgKyBrZXl3b3JkICsgJ1wiIGlzIGxvbmdlciB0aGFuIHRoZSA3OS1jaGFyYWN0ZXIgbGltaXQgaW1wb3NlZCBieSB0aGUgUE5HIHNwZWNpZmljYXRpb24nKVxuICB9XG5cbiAgdmFyIHRvdGFsU2l6ZSA9IGtleXdvcmQubGVuZ3RoICsgY29udGVudC5sZW5ndGggKyAxXG4gIHZhciBvdXRwdXQgPSBuZXcgVWludDhBcnJheSh0b3RhbFNpemUpXG4gIHZhciBpZHggPSAwXG4gIHZhciBjb2RlXG5cbiAgZm9yICh2YXIgaSA9IDA7IGkgPCBrZXl3b3JkLmxlbmd0aDsgaSsrKSB7XG4gICAgaWYgKCEoY29kZSA9IGtleXdvcmQuY2hhckNvZGVBdChpKSkpIHtcbiAgICAgIHRocm93IG5ldyBFcnJvcignMHgwMCBjaGFyYWN0ZXIgaXMgbm90IHBlcm1pdHRlZCBpbiB0RVh0IGtleXdvcmRzJylcbiAgICB9XG5cbiAgICBvdXRwdXRbaWR4KytdID0gY29kZVxuICB9XG5cbiAgb3V0cHV0W2lkeCsrXSA9IDBcblxuICBmb3IgKHZhciBqID0gMDsgaiA8IGNvbnRlbnQubGVuZ3RoOyBqKyspIHtcbiAgICBpZiAoIShjb2RlID0gY29udGVudC5jaGFyQ29kZUF0KGopKSkge1xuICAgICAgdGhyb3cgbmV3IEVycm9yKCcweDAwIGNoYXJhY3RlciBpcyBub3QgcGVybWl0dGVkIGluIHRFWHQgY29udGVudCcpXG4gICAgfVxuXG4gICAgb3V0cHV0W2lkeCsrXSA9IGNvZGVcbiAgfVxuXG4gIHJldHVybiB7XG4gICAgbmFtZTogJ3RFWHQnLFxuICAgIGRhdGE6IG91dHB1dFxuICB9XG59XG4iXSwibmFtZXMiOltdLCJpZ25vcmVMaXN0IjpbMF0sInNvdXJjZVJvb3QiOiIifQ==\n//# sourceURL=webpack-internal:///(ssr)/./node_modules/png-chunk-text/encode.js\n");

/***/ }),

/***/ "(ssr)/./node_modules/png-chunk-text/index.js":
/*!**********************************************!*\
  !*** ./node_modules/png-chunk-text/index.js ***!
  \**********************************************/
/***/ ((__unused_webpack_module, exports, __webpack_require__) => {

eval("exports.encode = __webpack_require__(/*! ./encode */ \"(ssr)/./node_modules/png-chunk-text/encode.js\")\nexports.decode = __webpack_require__(/*! ./decode */ \"(ssr)/./node_modules/png-chunk-text/decode.js\")\n//# sourceURL=[module]\n//# sourceMappingURL=data:application/json;charset=utf-8;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiKHNzcikvLi9ub2RlX21vZHVsZXMvcG5nLWNodW5rLXRleHQvaW5kZXguanMiLCJtYXBwaW5ncyI6IkFBQUEscUdBQW9DO0FBQ3BDLHFHQUFvQyIsInNvdXJjZXMiOlsiL1VzZXJzL3dhbmd4dC9teXNwYWNlL0NyZWF0aUNhbnZhcy9ub2RlX21vZHVsZXMvcG5nLWNodW5rLXRleHQvaW5kZXguanMiXSwic291cmNlc0NvbnRlbnQiOlsiZXhwb3J0cy5lbmNvZGUgPSByZXF1aXJlKCcuL2VuY29kZScpXG5leHBvcnRzLmRlY29kZSA9IHJlcXVpcmUoJy4vZGVjb2RlJylcbiJdLCJuYW1lcyI6W10sImlnbm9yZUxpc3QiOlswXSwic291cmNlUm9vdCI6IiJ9\n//# sourceURL=webpack-internal:///(ssr)/./node_modules/png-chunk-text/index.js\n");

/***/ })

};
;