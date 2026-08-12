import { useEffect, useState } from "react";
import "./App.css";

function App() {
  const [display, setDisplay] = useState("0");
  const [expression, setExpression] = useState("");
  const [scientific, setScientific] = useState(true);
  const [history, setHistory] = useState([]);
  const [memory, setMemory] = useState(0);
  const [angleMode, setAngleMode] = useState("DEG");

  // -----------------------------
  // Display helper
  // -----------------------------
  const addToDisplay = (value) => {
    setDisplay((prev) => {
      if (prev === "0" && value !== ".") return value;
      return prev + value;
    });
  };

  // -----------------------------
  // Clear
  // -----------------------------
  const clear = () => {
    setDisplay("0");
    setExpression("");
  };

  // -----------------------------
  // Delete
  // -----------------------------
  const deleteLast = () => {
    setDisplay((prev) => {
      if (prev.length <= 1) return "0";
      return prev.slice(0, -1);
    });
  };

  // -----------------------------
  // Operators
  // -----------------------------
  const operator = (op) => {
    setDisplay((prev) => {
      if (prev === "0") return prev;
      return prev + op;
    });
  };

  // -----------------------------
  // Factorial
  // -----------------------------
  const factorial = (n) => {
    if (n < 0 || !Number.isInteger(n)) return NaN;

    let result = 1;

    for (let i = 2; i <= n; i++) {
      result *= i;
    }

    return result;
  };

  // -----------------------------
  // Evaluate expression
  // -----------------------------
  const calculate = () => {
    try {
      let expr = display
        .replace(/×/g, "*")
        .replace(/÷/g, "/")
        .replace(/π/g, "Math.PI")
        .replace(/\be\b/g, "Math.E");

      // Percentage
      expr = expr.replace(/(\d+(?:\.\d+)?)%/g, "($1/100)");

      // Square root
      expr = expr.replace(/√(\d+(?:\.\d+)?)/g, "Math.sqrt($1)");

      // Factorial
      expr = expr.replace(
        /(\d+(?:\.\d+)?)!/g,
        (_, num) => `factorial(${num})`
      );

      // Power
      expr = expr.replace(
        /(\d+(?:\.\d+)?)\^(\d+(?:\.\d+)?)/g,
        "Math.pow($1,$2)"
      );

      // Trigonometry
      expr = expr.replace(
        /sin\(([^)]+)\)/g,
        (_, value) =>
          angleMode === "DEG"
            ? `Math.sin((${value}) * Math.PI / 180)`
            : `Math.sin(${value})`
      );

      expr = expr.replace(
        /cos\(([^)]+)\)/g,
        (_, value) =>
          angleMode === "DEG"
            ? `Math.cos((${value}) * Math.PI / 180)`
            : `Math.cos(${value})`
      );

      expr = expr.replace(
        /tan\(([^)]+)\)/g,
        (_, value) =>
          angleMode === "DEG"
            ? `Math.tan((${value}) * Math.PI / 180)`
            : `Math.tan(${value})`
      );

      expr = expr.replace(/log\(([^)]+)\)/g, "Math.log10($1)");
      expr = expr.replace(/ln\(([^)]+)\)/g, "Math.log($1)");

      // Only allow safe calculator characters
      if (!/^[0-9+\-*/().,\sA-Za-z_]+$/.test(expr)) {
        throw new Error("Invalid expression");
      }

      const result = Function(
        "factorial",
        `"use strict"; return (${expr})`
      )(factorial);

      if (!Number.isFinite(result)) {
        throw new Error("Invalid calculation");
      }

      const rounded =
        Math.abs(result) < 1e-10
          ? 0
          : Number(result.toPrecision(12));

      const newHistory = [
        {
          expression: display,
          result: rounded,
          id: Date.now(),
        },
        ...history,
      ].slice(0, 20);

      setHistory(newHistory);
      setExpression(display);
      setDisplay(String(rounded));
    } catch {
      setExpression(display);
      setDisplay("Error");

      setTimeout(() => {
        setDisplay("0");
      }, 1000);
    }
  };

  // -----------------------------
  // Scientific functions
  // -----------------------------
  const scientificFunction = (func) => {
    if (display === "Error") return;

    switch (func) {
      case "sin":
      case "cos":
      case "tan":
      case "log":
      case "ln":
        setDisplay((prev) => `${func}(${prev})`);
        break;

      case "sqrt":
        setDisplay((prev) => `√${prev}`);
        break;

      case "square":
        setDisplay((prev) => `${prev}^2`);
        break;

      case "cube":
        setDisplay((prev) => `${prev}^3`);
        break;

      case "factorial":
        setDisplay((prev) => `${prev}!`);
        break;

      case "inverse":
        setDisplay((prev) => `1/(${prev})`);
        break;

      case "pi":
        addToDisplay("π");
        break;

      case "e":
        addToDisplay("e");
        break;

      case "open":
        addToDisplay("(");
        break;

      case "close":
        addToDisplay(")");
        break;

      default:
        break;
    }
  };

  // -----------------------------
  // Toggle +/- 
  // -----------------------------
  const toggleSign = () => {
    setDisplay((prev) => {
      if (prev === "0") return prev;

      if (prev.startsWith("-")) {
        return prev.substring(1);
      }

      return "-" + prev;
    });
  };

  // -----------------------------
  // Memory functions
  // -----------------------------
  const memoryClear = () => setMemory(0);

  const memoryRecall = () => {
    setDisplay(String(memory));
  };

  const memoryAdd = () => {
    const value = parseFloat(display);

    if (!isNaN(value)) {
      setMemory((prev) => prev + value);
    }
  };

  const memorySubtract = () => {
    const value = parseFloat(display);

    if (!isNaN(value)) {
      setMemory((prev) => prev - value);
    }
  };

  // -----------------------------
  // Copy result
  // -----------------------------
  const copyResult = async () => {
    try {
      await navigator.clipboard.writeText(display);
    } catch {
      console.log("Copy failed");
    }
  };

  // -----------------------------
  // Keyboard support
  // -----------------------------
  useEffect(() => {
    const handleKeyDown = (event) => {
      const key = event.key;

      if (/^[0-9.]$/.test(key)) {
        addToDisplay(key);
      }

      if (["+", "-", "*", "/"].includes(key)) {
        operator(key === "*" ? "×" : key === "/" ? "÷" : key);
      }

      if (key === "Enter" || key === "=") {
        calculate();
      }

      if (key === "Backspace") {
        deleteLast();
      }

      if (key === "Escape") {
        clear();
      }

      if (key === "%") {
        addToDisplay("%");
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  });

  return (
    <div className="app">
      {/* Background decoration */}
      <div className="background-glow glow-one"></div>
      <div className="background-glow glow-two"></div>

      <main className="container">

        {/* ================= HEADER ================= */}
        <header className="header">

          <div className="brand">
            <div className="logo">
              Σ
            </div>

            <div>
              <h1>SmartCalc</h1>
              <p>Professional Calculation Suite</p>
            </div>
          </div>

          <button
            className="mode-button"
            onClick={() => setScientific((prev) => !prev)}
          >
            {scientific ? "Basic Mode" : "Scientific Mode"}
          </button>

        </header>

        {/* ================= MAIN GRID ================= */}
        <section className="calculator-layout">

          {/* ================= CALCULATOR ================= */}
          <div className="calculator-card">

            {/* Status bar */}
            <div className="status-bar">
              <span>
                <span className="status-dot"></span>
                SYSTEM ONLINE
              </span>

              <span className="keyboard-status">
                ⌨ Keyboard enabled
              </span>
            </div>

            {/* DISPLAY */}
            <div className="display-container">

              <div className="display-top">
                {expression || "Ready for calculation"}

                <button
                  className="copy-button"
                  onClick={copyResult}
                  title="Copy result"
                >
                  Copy
                </button>
              </div>

              <input
                type="text"
                className={`display ${
                  display.length > 15 ? "display-small" : ""
                } ${
                  display.length > 25 ? "display-tiny" : ""
                }`}
                value={display}
                readOnly
              />

            </div>

            {/* ================= MEMORY ================= */}
            <div className="memory-bar">

              <span>
                Memory:
                <strong>{memory}</strong>
              </span>

              <div className="memory-buttons">

                <button onClick={memoryClear}>
                  MC
                </button>

                <button onClick={memoryRecall}>
                  MR
                </button>

                <button onClick={memoryAdd}>
                  M+
                </button>

                <button onClick={memorySubtract}>
                  M−
                </button>

              </div>

            </div>

            {/* ================= SCIENTIFIC ================= */}
            {scientific && (
              <div className="scientific-section">

                <div className="section-title">
                  <span>SCIENTIFIC FUNCTIONS</span>

                  <button
                    className="angle-button"
                    onClick={() =>
                      setAngleMode((prev) =>
                        prev === "DEG" ? "RAD" : "DEG"
                      )
                    }
                  >
                    {angleMode}
                  </button>
                </div>

                <div className="scientific-grid">

                  <button onClick={() => scientificFunction("sin")}>
                    sin
                  </button>

                  <button onClick={() => scientificFunction("cos")}>
                    cos
                  </button>

                  <button onClick={() => scientificFunction("tan")}>
                    tan
                  </button>

                  <button onClick={() => scientificFunction("log")}>
                    log
                  </button>

                  <button onClick={() => scientificFunction("ln")}>
                    ln
                  </button>

                  <button onClick={() => scientificFunction("sqrt")}>
                    √
                  </button>

                  <button onClick={() => scientificFunction("square")}>
                    x²
                  </button>

                  <button onClick={() => scientificFunction("cube")}>
                    x³
                  </button>

                  <button onClick={() => addToDisplay("^")}>
                    xʸ
                  </button>

                  <button onClick={() => scientificFunction("pi")}>
                    π
                  </button>

                  <button onClick={() => scientificFunction("e")}>
                    e
                  </button>

                  <button onClick={() => scientificFunction("open")}>
                    (
                  </button>

                  <button onClick={() => scientificFunction("close")}>
                    )
                  </button>

                  <button onClick={() => scientificFunction("inverse")}>
                    1/x
                  </button>

                  <button onClick={() => scientificFunction("factorial")}>
                    n!
                  </button>

                </div>

              </div>
            )}

            {/* ================= BASIC KEYS ================= */}
            <div className="button-grid">

              <button
                className="control-button"
                onClick={clear}
              >
                AC
              </button>

              <button
                className="control-button"
                onClick={deleteLast}
              >
                DEL
              </button>

              <button
                className="operator-button"
                onClick={() => addToDisplay("%")}
              >
                %
              </button>

              <button
                className="operator-button"
                onClick={() => operator("÷")}
              >
                ÷
              </button>

              <button onClick={() => addToDisplay("7")}>
                7
              </button>

              <button onClick={() => addToDisplay("8")}>
                8
              </button>

              <button onClick={() => addToDisplay("9")}>
                9
              </button>

              <button
                className="operator-button"
                onClick={() => operator("×")}
              >
                ×
              </button>

              <button onClick={() => addToDisplay("4")}>
                4
              </button>

              <button onClick={() => addToDisplay("5")}>
                5
              </button>

              <button onClick={() => addToDisplay("6")}>
                6
              </button>

              <button
                className="operator-button"
                onClick={() => operator("-")}
              >
                −
              </button>

              <button onClick={() => addToDisplay("1")}>
                1
              </button>

              <button onClick={() => addToDisplay("2")}>
                2
              </button>

              <button onClick={() => addToDisplay("3")}>
                3
              </button>

              <button
                className="operator-button"
                onClick={() => operator("+")}
              >
                +
              </button>

              <button
                className="control-button"
                onClick={toggleSign}
              >
                ±
              </button>

              <button
                className="zero-button"
                onClick={() => addToDisplay("0")}
              >
                0
              </button>

              <button onClick={() => addToDisplay(".")}>
                .
              </button>

              <button
                className="equals-button"
                onClick={calculate}
              >
                =
              </button>

            </div>

            {/* Footer */}
            <div className="calculator-footer">
              <span>SmartCalc Engine v2.0</span>
              <span>Click result to copy</span>
            </div>

          </div>

          {/* ================= HISTORY ================= */}
          <aside className="history-card">

            <div className="history-header">

              <div>
                <h2>
                  ↻ &nbsp; Calculation History
                </h2>

                <p>
                  {history.length} saved calculation
                  {history.length !== 1 ? "s" : ""}
                </p>
              </div>

              <button
                className="clear-history"
                onClick={() => setHistory([])}
              >
                Clear
              </button>

            </div>

            <div className="history-content">

              {history.length === 0 ? (

                <div className="empty-history">

                  <div className="empty-icon">
                    Σ
                  </div>

                  <h3>
                    No calculations yet
                  </h3>

                  <p>
                    Your recent calculations will appear here.
                  </p>

                </div>

              ) : (

                history.map((item) => (

                  <button
                    className="history-item"
                    key={item.id}
                    onClick={() => setDisplay(String(item.result))}
                  >

                    <span className="history-expression">
                      {item.expression}
                    </span>

                    <strong>
                      = {item.result}
                    </strong>

                  </button>

                ))

              )}

            </div>

            {/* History footer */}
            <div className="history-footer">

              <div>
                <span>Calculations</span>
                <strong>{history.length}</strong>
              </div>

              <div>
                <span>Memory</span>
                <strong>{memory}</strong>
              </div>

            </div>

          </aside>

        </section>

        {/* ================= APP FOOTER ================= */}
        <footer className="app-footer">

          <span>SmartCalc Pro</span>

          <span>Built with React + Vite</span>

          <span>Keyboard shortcuts supported</span>

        </footer>

      </main>
    </div>
  );
}

export default App;