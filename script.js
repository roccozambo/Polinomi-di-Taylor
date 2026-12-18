/* === AREA DOMANDE DEL QUIZ === */
const QUIZ_QUESTIONS = new Array(
  {
    question: "1. Per calcolare $\\lim_{x \\to 0} \\frac{\\int_0^x \\sin(t^2)\\,dt}{x^3}$, quale metodo è più rapido?",
    options: new Array(
      "Regola di De L'Hôpital (basta una sola derivata)",
      "Sviluppo di Taylor fino all'ordine 6",
      "Nessuno dei due, il limite non esiste"
    ),
    correctIndex: 0,
    explanation: "Con De L'Hôpital derivi subito l'integrale ottenendo $\\lim_{x \\to 0} \\frac{\\sin(x^2)}{3x^2} = \\frac{1}{3}$!"
  },
  {
    question: "2. Perché nella formula del pendolo $\\sin(\\theta) \\approx \\theta$ non compare il termine con $\\theta^2$?",
    options: new Array(
      "Perché $\\sin(\\theta)$ è una funzione dispari e la sua derivata seconda in $0$ vale $0$",
      "Perché in fisica si trascurano sempre tutte le potenze pari",
      "Perché $\\theta^2$ tenderebbe a infinito"
    ),
    correctIndex: 0,
    explanation: "Poiché $f''(x) = -\\sin(x)$, in $x_0 = 0$ si ha $f''(0) = 0$: il primo termine correttivo dopo $\\theta$ è $-\\frac{\\theta^3}{6}$."
  },
  {
    question: "3. Quanto vale $\\lim_{x \\to 0} \\frac{1 - \\cos(x)}{x^2}$ usando $\\cos(x) = 1 - \\frac{x^2}{2} + o(x^2)$?",
    options: new Array("0", "1", "1/2"),
    correctIndex: 2,
    explanation: "Sostituendo: $\\frac{1 - (1 - x^2/2 + o(x^2))}{x^2} = \\frac{x^2/2 + o(x^2)}{x^2} \\to \\frac{1}{2}$."
  }
);

document.addEventListener('DOMContentLoaded', () => {
  const canvas = document.getElementById('taylorCanvas');
  const ctx = canvas ? canvas.getContext('2d') : null;
  const angleSlider = document.getElementById('angleSlider');
  const angleValueText = document.getElementById('angleValue');
  const btnDecreaseDegree = document.getElementById('btnDecreaseDegree');
  const btnIncreaseDegree = document.getElementById('btnIncreaseDegree');
  const degreeValueText = document.getElementById('degreeValue');
  const polynomialFormula = document.getElementById('polynomialFormula');
  const liveReadout = document.getElementById('live-readout');

  const pCanvas = document.getElementById('pendulumCanvas');
  const pCtx = pCanvas ? pCanvas.getContext('2d') : null;
  const btnResetPendulum = document.getElementById('btnResetPendulum');

  const funcCanvas = document.getElementById('funcCanvas');
  const fCtx = funcCanvas ? funcCanvas.getContext('2d') : null;
  const functionSelect = document.getElementById('functionSelect');
  const legendFuncName2 = document.getElementById('legendFuncName2');
  const centerSlider = document.getElementById('centerSlider');
  const centerValueText = document.getElementById('centerValue');
  const evalSlider2 = document.getElementById('evalSlider2');
  const evalValueText2 = document.getElementById('evalValue2');
  const btnDecreaseDegree2 = document.getElementById('btnDecreaseDegree2');
  const btnIncreaseDegree2 = document.getElementById('btnIncreaseDegree2');
  const degreeValueText2 = document.getElementById('degreeValue2');
  const polynomialFormula2 = document.getElementById('polynomialFormula2');
  const liveReadout2 = document.getElementById('live-readout-2');

  let currentAngle = 0.5;
  let sinDegree = 1;
  let thetaReal = currentAngle, omegaReal = 0;
  let thetaApprox = currentAngle, omegaApprox = 0;

  let currentFunc2 = 'cos';
  let func2Degree = 2;
  let centerX0 = 0.0;
  let evalX2 = 0.5;

  const MIN_DEGREE = 0;
  const MAX_DEGREE = 10;

  function resetPendulum() {
    thetaReal = currentAngle;
    omegaReal = 0;
    thetaApprox = currentAngle;
    omegaApprox = 0;
  }

  function factorial(n) {
    let res = 1;
    for (let i = 2; i <= n; i++) res *= i;
    return res;
  }

  function evalExactFunction(x, funcType) {
    if (funcType === 'sin') return Math.sin(x);
    if (funcType === 'cos') return Math.cos(x);
    if (funcType === 'exp') return Math.exp(x);
    if (funcType === 'ln') return x > -0.99 ? Math.log(1 + x) : NaN;
    return 0;
  }

  function evalDerivativeAt(k, x0, funcType) {
    if (funcType === 'sin') {
      const rem = k % 4;
      if (rem === 0) return Math.sin(x0);
      if (rem === 1) return Math.cos(x0);
      if (rem === 2) return -Math.sin(x0);
      return -Math.cos(x0);
    }
    if (funcType === 'cos') {
      const rem = k % 4;
      if (rem === 0) return Math.cos(x0);
      if (rem === 1) return -Math.sin(x0);
      if (rem === 2) return -Math.cos(x0);
      return Math.sin(x0);
    }
    if (funcType === 'exp') {
      return Math.exp(x0);
    }
    if (funcType === 'ln') {
      if (x0 <= -0.95) return NaN;
      if (k === 0) return Math.log(1 + x0);
      const sign = (k % 2 === 1) ? 1 : -1;
      return sign * factorial(k - 1) / Math.pow(1 + x0, k);
    }
    return 0;
  }

  function evalTaylorPolynomial(x, degree, funcType, x0) {
    let sum = 0;
    const dx = x - x0;
    for (let k = 0; k <= degree; k++) {
      const deriv = evalDerivativeAt(k, x0, funcType);
      if (isNaN(deriv)) return NaN;
      sum += (deriv / factorial(k)) * Math.pow(dx, k);
    }
    return sum;
  }

  function buildPolynomialString(degree, funcType, x0) {
    if (funcType === 'ln' && x0 <= -0.95) {
      return 'Fuori dominio: per ln(1 + x) serve x<sub>0</sub> > −1';
    }
    let terms = new Array();
    const isZeroCenter = Math.abs(x0) < 1e-6;
    const baseVar = isZeroCenter ? 'x' : `(x ${x0 > 0 ? '− ' + x0.toFixed(1) : '+ ' + Math.abs(x0).toFixed(1)})`;

    for (let k = 0; k <= degree; k++) {
      const deriv = evalDerivativeAt(k, x0, funcType);
      const coeff = deriv / factorial(k);
      if (Math.abs(coeff) < 1e-6) continue;

      const sign = terms.length === 0 ? (coeff < 0 ? '−' : '') : (coeff < 0 ? ' − ' : ' + ');
      const absCoeffStr = isZeroCenter && (funcType === 'sin' || funcType === 'cos' || funcType === 'exp')
        ? (k <= 1 ? '1' : `1/${factorial(k)}`)
        : Math.abs(coeff).toFixed(2).replace(/\.00$/, '');

      if (k === 0) {
        terms.push(`${sign}${absCoeffStr}`);
      } else {
        const coeffPrefix = (absCoeffStr === '1') ? '' : `${absCoeffStr}·`;
        const powerStr = (k === 1) ? baseVar : `${baseVar}<sup>${k}</sup>`;
        terms.push(`${sign}${coeffPrefix}${powerStr}`);
      }
    }
    return `P<sub>${degree}</sub>(x) = ${terms.length > 0 ? terms.join('') : '0'}`;
  }
  function renderTaylorCanvas(targetCanvas, targetCtx, funcType, degree, evalX, x0, readoutElement) {
    if (!targetCanvas || !targetCtx) return;
    const width = targetCanvas.width;
    const height = targetCanvas.height;
    targetCtx.clearRect(0, 0, width, height);

    const xMin = -3.5, xMax = 3.5, yMin = -2.2, yMax = 3.2;
    const scaleX = width / (xMax - xMin);
    const scaleY = height / (yMax - yMin);
    const originX = width / 2;
    const originY = height * (yMax / (yMax - yMin));

    targetCtx.strokeStyle = '#e2e8f0';
    targetCtx.lineWidth = 1;
    for (let x = Math.ceil(xMin); x <= xMax; x++) {
      const px = originX + x * scaleX;
      targetCtx.beginPath();
      targetCtx.moveTo(px, 0);
      targetCtx.lineTo(px, height);
      targetCtx.stroke();
    }
    for (let y = Math.ceil(yMin); y <= yMax; y++) {
      const py = originY - y * scaleY;
      targetCtx.beginPath();
      targetCtx.moveTo(0, py);
      targetCtx.lineTo(width, py);
      targetCtx.stroke();
    }

    targetCtx.strokeStyle = '#64748b';
    targetCtx.lineWidth = 2;
    targetCtx.beginPath();
    targetCtx.moveTo(0, originY);
    targetCtx.lineTo(width, originY);
    targetCtx.moveTo(originX, 0);
    targetCtx.lineTo(originX, height);
    targetCtx.stroke();

    // Asintoto verticale x = -1 per ln(1+x)
    if (funcType === 'ln') {
      const asymX = originX - 1 * scaleX;
      targetCtx.strokeStyle = '#9333ea';
      targetCtx.lineWidth = 1.5;
      targetCtx.setLineDash(new Array(4, 4));
      targetCtx.beginPath();
      targetCtx.moveTo(asymX, 0);
      targetCtx.lineTo(asymX, height);
      targetCtx.stroke();
      targetCtx.setLineDash(new Array());
    }

    targetCtx.strokeStyle = '#2563eb';
    targetCtx.lineWidth = 3;
    targetCtx.beginPath();
    let started = false;
    for (let px = 0; px <= width; px++) {
      const x = (px - originX) / scaleX;
      const y = evalExactFunction(x, funcType);
      if (!isNaN(y) && y >= yMin - 2 && y <= yMax + 2) {
        const py = originY - y * scaleY;
        if (!started) {
          targetCtx.moveTo(px, py);
          started = true;
        } else {
          targetCtx.lineTo(px, py);
        }
      } else {
        started = false;
      }
    }
    targetCtx.stroke();

    targetCtx.strokeStyle = '#dc2626';
    targetCtx.lineWidth = 2.5;
    targetCtx.setLineDash(new Array(6, 4));
    targetCtx.beginPath();
    started = false;
    for (let px = 0; px <= width; px++) {
      const x = (px - originX) / scaleX;
      const polyY = evalTaylorPolynomial(x, degree, funcType, x0);
      if (!isNaN(polyY)) {
        const py = originY - polyY * scaleY;
        if (!started) {
          targetCtx.moveTo(px, py);
          started = true;
        } else {
          targetCtx.lineTo(px, py);
        }
      }
    }
    targetCtx.stroke();
    targetCtx.setLineDash(new Array());

    const centerY = evalExactFunction(x0, funcType);
    if (!isNaN(centerY)) {
      const cPx = originX + x0 * scaleX;
      const cPy = originY - centerY * scaleY;
      targetCtx.fillStyle = '#f59e0b';
      targetCtx.beginPath();
      targetCtx.arc(cPx, cPy, 5, 0, Math.PI * 2);
      targetCtx.fill();
      targetCtx.strokeStyle = '#ffffff';
      targetCtx.lineWidth = 1.5;
      targetCtx.stroke();
    }

    if (!readoutElement) return;
    const exactY = evalExactFunction(evalX, funcType);
    const approxY = evalTaylorPolynomial(evalX, degree, funcType, x0);
    if (!isNaN(exactY) && !isNaN(approxY)) {
      const pointX = originX + evalX * scaleX;
      const pointExactY = originY - exactY * scaleY;
      const pointApproxY = originY - approxY * scaleY;

      targetCtx.strokeStyle = '#16a34a';
      targetCtx.lineWidth = 2.5;
      targetCtx.beginPath();
      targetCtx.moveTo(pointX, pointExactY);
      targetCtx.lineTo(pointX, pointApproxY);
      targetCtx.stroke();

      targetCtx.fillStyle = '#2563eb';
      targetCtx.beginPath();
      targetCtx.arc(pointX, pointExactY, 4.5, 0, Math.PI * 2);
      targetCtx.fill();

      targetCtx.fillStyle = '#dc2626';
      targetCtx.beginPath();
      targetCtx.arc(pointX, pointApproxY, 4.5, 0, Math.PI * 2);
      targetCtx.fill();

      const absError = Math.abs(exactY - approxY);
      const relError = Math.abs(exactY) > 1e-6 ? (absError / Math.abs(exactY)) * 100 : 0;
      readoutElement.innerHTML = `x = <strong>${evalX.toFixed(2)}</strong> | f(x) = <strong>${exactY.toFixed(4)}</strong> | P<sub>${degree}</sub>(x) = <strong>${approxY.toFixed(4)}</strong> | Err.: <strong>${absError.toFixed(4)}</strong> (${relError.toFixed(1)}%)`;
    } else {
      readoutElement.innerHTML = `x = <strong>${evalX.toFixed(2)}</strong> — Fuori dominio per ln(1+x)`;
    }
  }

  function drawAllGraphs() {
    renderTaylorCanvas(canvas, ctx, 'sin', sinDegree, currentAngle, 0, liveReadout);
    renderTaylorCanvas(funcCanvas, fCtx, currentFunc2, func2Degree, evalX2, centerX0, liveReadout2);
  }
  function animatePendulums() {
    if (!pCanvas || !pCtx) return;
    const dt = 0.025, gOverL = 4.0;
    omegaReal -= gOverL * Math.sin(thetaReal) * dt;
    thetaReal += omegaReal * dt;
    omegaApprox -= gOverL * thetaApprox * dt;
    thetaApprox += omegaApprox * dt;

    const w = pCanvas.width, h = pCanvas.height;
    pCtx.clearRect(0, 0, w, h);
    const pivotX = w / 2, pivotY = 16, rodLength = 88;

    pCtx.strokeStyle = '#e2e8f0';
    pCtx.setLineDash(new Array(4, 4));
    pCtx.beginPath();
    pCtx.moveTo(pivotX, pivotY);
    pCtx.lineTo(pivotX, pivotY + rodLength + 16);
    pCtx.stroke();
    pCtx.setLineDash(new Array());

    const approxX = pivotX + rodLength * Math.sin(thetaApprox);
    const approxY = pivotY + rodLength * Math.cos(thetaApprox);
    pCtx.strokeStyle = 'rgba(220, 38, 38, 0.55)';
    pCtx.lineWidth = 2;
    pCtx.beginPath();
    pCtx.moveTo(pivotX, pivotY);
    pCtx.lineTo(approxX, approxY);
    pCtx.stroke();
    pCtx.fillStyle = 'rgba(220, 38, 38, 0.8)';
    pCtx.beginPath();
    pCtx.arc(approxX, approxY, 9.5, 0, Math.PI * 2);
    pCtx.fill();

    const realX = pivotX + rodLength * Math.sin(thetaReal);
    const realY = pivotY + rodLength * Math.cos(thetaReal);
    pCtx.strokeStyle = '#2563eb';
    pCtx.lineWidth = 2.5;
    pCtx.beginPath();
    pCtx.moveTo(pivotX, pivotY);
    pCtx.lineTo(realX, realY);
    pCtx.stroke();
    pCtx.fillStyle = '#2563eb';
    pCtx.beginPath();
    pCtx.arc(realX, realY, 9.5, 0, Math.PI * 2);
    pCtx.fill();

    pCtx.fillStyle = '#0f172a';
    pCtx.beginPath();
    pCtx.arc(pivotX, pivotY, 4, 0, Math.PI * 2);
    pCtx.fill();

    requestAnimationFrame(animatePendulums);
  }

  function renderQuiz() {
    const container = document.getElementById('quiz-container');
    if (!container) return;
    container.innerHTML = '';
    QUIZ_QUESTIONS.forEach((q) => {
      const itemDiv = document.createElement('div');
      itemDiv.className = 'quiz-item';
      const questionP = document.createElement('p');
      questionP.className = 'quiz-question';
      questionP.innerHTML = q.question;
      itemDiv.appendChild(questionP);

      const optionsDiv = document.createElement('div');
      optionsDiv.className = 'quiz-options';
      const feedbackDiv = document.createElement('div');
      feedbackDiv.className = 'quiz-feedback';
      feedbackDiv.innerHTML = q.explanation;

      q.options.forEach((optText, optIndex) => {
        const btn = document.createElement('button');
        btn.className = 'quiz-opt-btn';
        btn.innerHTML = optText;
        btn.addEventListener('click', () => {
          optionsDiv.querySelectorAll('button').forEach((b, idx) => {
            b.disabled = true;
            if (idx === q.correctIndex) b.classList.add('correct');
          });
          if (optIndex !== q.correctIndex) btn.classList.add('wrong');
          feedbackDiv.classList.add('show');
          if (window.MathJax) MathJax.typesetPromise(new Array(feedbackDiv));
        });
        optionsDiv.appendChild(btn);
      });

      itemDiv.appendChild(optionsDiv);
      itemDiv.appendChild(feedbackDiv);
      container.appendChild(itemDiv);
    });
    if (window.MathJax) MathJax.typesetPromise(new Array(container));
  }

  if (angleSlider) {
    angleSlider.addEventListener('input', (e) => {
      currentAngle = parseFloat(e.target.value);
      if (angleValueText) {
        angleValueText.textContent = `${currentAngle.toFixed(2)} rad (${(currentAngle * 180 / Math.PI).toFixed(1)}°)`;
      }
      resetPendulum();
      drawAllGraphs();
    });
  }

  if (btnResetPendulum) {
    btnResetPendulum.addEventListener('click', resetPendulum);
  }

  function updateSinControls() {
    if (degreeValueText) degreeValueText.textContent = `Grado ${sinDegree}`;
    if (polynomialFormula) polynomialFormula.innerHTML = buildPolynomialString(sinDegree, 'sin', 0);
    if (btnDecreaseDegree) btnDecreaseDegree.disabled = (sinDegree <= MIN_DEGREE);
    if (btnIncreaseDegree) btnIncreaseDegree.disabled = (sinDegree >= MAX_DEGREE);
    drawAllGraphs();
  }

  if (btnDecreaseDegree) {
    btnDecreaseDegree.addEventListener('click', () => {
      if (sinDegree > MIN_DEGREE) {
        sinDegree -= 1;
        updateSinControls();
      }
    });
  }

  if (btnIncreaseDegree) {
    btnIncreaseDegree.addEventListener('click', () => {
      if (sinDegree < MAX_DEGREE) {
        sinDegree += 1;
        updateSinControls();
      }
    });
  }

  function updateFunc2Controls() {
    if (degreeValueText2) degreeValueText2.textContent = `Grado ${func2Degree}`;
    if (polynomialFormula2) polynomialFormula2.innerHTML = buildPolynomialString(func2Degree, currentFunc2, centerX0);
    if (btnDecreaseDegree2) btnDecreaseDegree2.disabled = (func2Degree <= MIN_DEGREE);
    if (btnIncreaseDegree2) btnIncreaseDegree2.disabled = (func2Degree >= MAX_DEGREE);
    drawAllGraphs();
  }

  if (centerSlider) {
    centerSlider.addEventListener('input', (e) => {
      centerX0 = parseFloat(e.target.value);
      if (centerValueText) centerValueText.textContent = centerX0.toFixed(2);
      updateFunc2Controls();
    });
  }

  if (evalSlider2) {
    evalSlider2.addEventListener('input', (e) => {
      evalX2 = parseFloat(e.target.value);
      if (evalValueText2) evalValueText2.textContent = evalX2.toFixed(2);
      drawAllGraphs();
    });
  }

  if (functionSelect) {
    functionSelect.addEventListener('change', (e) => {
      currentFunc2 = e.target.value;
      const labels = {
        sin: 'f(x) = sin(x)',
        cos: 'f(x) = cos(x)',
        exp: 'f(x) = eˣ',
        ln: 'f(x) = ln(1 + x)'
      };
      if (legendFuncName2) legendFuncName2.textContent = labels[currentFunc2];
      func2Degree = (currentFunc2 === 'cos') ? 2 : 1;
      updateFunc2Controls();
    });
  }

  if (btnDecreaseDegree2) {
    btnDecreaseDegree2.addEventListener('click', () => {
      if (func2Degree > MIN_DEGREE) {
        func2Degree -= 1;
        updateFunc2Controls();
      }
    });
  }

  if (btnIncreaseDegree2) {
    btnIncreaseDegree2.addEventListener('click', () => {
      if (func2Degree < MAX_DEGREE) {
        func2Degree += 1;
        updateFunc2Controls();
      }
    });
  }

  updateSinControls();
  updateFunc2Controls();
  animatePendulums();
  renderQuiz();
});
