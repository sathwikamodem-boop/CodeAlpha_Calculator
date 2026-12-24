let expression = "";

const expressionDisplay = document.getElementById("expression");
const resultDisplay = document.getElementById("result");

// Display values
function updateDisplay() {
    expressionDisplay.textContent = expression
        .replace(/\*/g, "×")
        .replace(/\//g, "÷");

    try {
        let answer = calculateExpression(expression);

        resultDisplay.textContent =
            Number.isFinite(answer)
            ? Number(answer.toFixed(8))
            : "Error";
    } catch {
        resultDisplay.textContent = expression ? "..." : "0";
    }
}

// Add values
function appendValue(value) {
    if (expression.length >= 40) return;

    if (expression === "Error") {
        expression = "";
    }

    expression += value;
    updateDisplay();
}

// Clear screen
function clearDisplay() {
    expression = "";
    updateDisplay();
}

// Delete last character
function deleteLast() {
    expression = expression.slice(0, -1);
    updateDisplay();
}

// Calculate expression safely
function calculateExpression(input) {
    let tokens = input.match(
        /(\d+\.?\d*|\.\d+|[+\-*/%])/g
    );

    if (!tokens || tokens.join("") !== input) {
        throw new Error("Invalid expression");
    }

    let index = 0;

    function factor() {
        let token = tokens[index++];

        if (token === "+" || token === "-") {
            let value = factor();
            return token === "-" ? -value : value;
        }

        let value = Number(token);

        if (!Number.isFinite(value)) {
            throw new Error("Invalid number");
        }

        return value;
    }

    function term() {
        let value = factor();

        while (
            tokens[index] === "*" ||
            tokens[index] === "/" ||
            tokens[index] === "%"
        ) {
            let operator = tokens[index++];
            let next = factor();

            if (operator === "*") value *= next;
            if (operator === "/") value /= next;
            if (operator === "%") value %= next;
        }

        return value;
    }

    function expressionResult() {
        let value = term();

        while (
            tokens[index] === "+" ||
            tokens[index] === "-"
        ) {
            let operator = tokens[index++];
            let next = term();

            if (operator === "+") value += next;
            if (operator === "-") value -= next;
        }

        return value;
    }

    let answer = expressionResult();

    if (index !== tokens.length || !Number.isFinite(answer)) {
        throw new Error("Invalid calculation");
    }

    return answer;
}

// Final calculation
function calculate() {
    try {
        if (!expression) return;

        let answer = calculateExpression(expression);

        expression = String(Number(answer.toFixed(8)));

        updateDisplay();
    } catch {
        expression = "Error";
        expressionDisplay.textContent = "";
        resultDisplay.textContent = "Error";
    }
}

// Keyboard support
document.addEventListener("keydown", function(event) {
    if (/^[0-9.+\-*/%]$/.test(event.key)) {
        appendValue(event.key);
    }
    else if (event.key === "Enter") {
        calculate();
    }
    else if (event.key === "Backspace") {
        deleteLast();
    }
    else if (event.key === "Escape") {
        clearDisplay();
    }
});