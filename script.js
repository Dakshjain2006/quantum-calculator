// ── State ──
let expr      = '';
let justCalc  = false;

// ── DOM refs ──
const resultEl = document.getElementById('result');
const exprEl   = document.getElementById('expr');

// ── Helpers ──
function updateDisplay(val) {
  resultEl.textContent = val;
  resultEl.classList.add('pulse');
  setTimeout(() => resultEl.classList.remove('pulse'), 200);
}

// ── Evaluation ──
// Works out an expression such as "2+3*4" without eval().
// Multiplication and division are done first, then addition and subtraction.
function evaluate(text) {
  const tokens = text.match(/(\d+\.?\d*|\.\d+)(e[+-]?\d+)?|[+\-*/]/gi) || [];
  if (tokens[0] === '-') tokens.unshift('0');               // a negative first number
  if ('+-*/'.includes(tokens[tokens.length - 1])) tokens.pop(); // "5+" means 5

  const terms = [Number(tokens[0])]; // numbers to add up at the end
  for (let i = 1; i < tokens.length; i += 2) {
    const value = Number(tokens[i + 1]);
    if (tokens[i] === '+') terms.push(value);
    else if (tokens[i] === '-') terms.push(-value);
    else if (tokens[i] === '*') terms.push(terms.pop() * value);
    else terms.push(terms.pop() / value);
  }
  const result = terms.reduce((sum, term) => sum + term, 0);
  if (!Number.isFinite(result)) throw new Error('No result'); // such as 1/0
  return Number(result.toPrecision(15)); // hides errors such as 0.1+0.2=0.30000000000000004
}

function showResult(value) {
  updateDisplay(value);
  expr     = String(value);
  justCalc = true;
}

function showError() {
  updateDisplay('Error');
  expr = '';
}

// ── Button handlers ──
function num(n) {
  if (justCalc) { expr = ''; justCalc = false; }
  expr += n;
  // Show the latest number typed
  updateDisplay(expr.match(/[\d.]+$/)[0].replace(/^0+(?=\d)/, ''));
  exprEl.textContent = '';
}

function op(o) {
  justCalc = false;
  if (!expr) expr = '0';
  if ('+-*/'.includes(expr.slice(-1))) {
    expr = expr.slice(0, -1); // replace duplicate operator
  }
  expr += o;
  exprEl.textContent = expr;
  const symbols = { '+': '+', '-': '−', '*': '×', '/': '÷' };
  updateDisplay(symbols[o]);
}

function clearAll() {
  expr = '';
  justCalc = false;
  updateDisplay(0);
  exprEl.textContent = '';
}

function del() {
  if (justCalc) { clearAll(); return; }
  expr = expr.slice(0, -1);
  updateDisplay(expr || 0);
  exprEl.textContent = expr;
}

function percent() {
  if (!expr) return;
  try { showResult(evaluate(`${evaluate(expr)}/100`)); } catch (_) { showError(); }
}

function dot() {
  if (justCalc) { expr = ''; justCalc = false; }
  const current = expr.split(/[+\-*/]/).pop();
  if (current.includes('.')) return;
  expr += current ? '.' : '0.';
  updateDisplay(expr.match(/[\d.]+$/)[0]);
}

function calculate() {
  if (!expr) return;
  exprEl.textContent = expr + ' =';
  try { showResult(evaluate(expr)); } catch (_) { showError(); }
}

// ── Keyboard support ──
document.addEventListener('keydown', (e) => {
  if ('0123456789'.includes(e.key))       num(e.key);
  else if (e.key === '.')                  dot();
  else if (['+', '-', '*', '/'].includes(e.key)) { e.preventDefault(); op(e.key); } // "/" opens search in Firefox
  else if (e.key === 'Enter' || e.key === '=')   { e.preventDefault(); calculate(); } // stops Enter pressing a focused button
  else if (e.key === 'Backspace')          del();
  else if (e.key === 'Escape')             clearAll();
  else if (e.key === '%')                  percent();
});
