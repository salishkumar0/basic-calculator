
const display = document.getElementById("display");

// Add value to display
function appendValue(value) {
    if (display.value === "Error") {
        display.value = "";
    }

    display.value += value;
}

// Clear display
function clearDisplay() {
    display.value = "";
}

// Delete last character
function deleteLast() {
    display.value = display.value.slice(0, -1);
}

// Mathematical expression parser
function calculate() {
    const expression = display.value.replace(/\s/g, "");

    try {
        const tokens = expression.match(
            /\d*\.?\d+|[()+\-*/%]/g
        );

        if (!tokens || tokens.join("") !== expression) {
            throw new Error("Invalid expression");
        }

        let index = 0;

        function parsePrimary() {
            const token = tokens[index];

            if (token === "(") {
                index++;

                const value = parseExpression();

                if (tokens[index] !== ")") {
                    throw new Error("Missing bracket");
                }

                index++;
                return value;
            }

            if (/^\d*\.?\d+$/.test(token || "")) {
                index++;
                return Number(token);
            }

            throw new Error("Invalid number");
        }

        function parsePostfix() {
            let value = parsePrimary();

            while (tokens[index] === "%") {
                value = value / 100;
                index++;
            }

            return value;
        }

        function parseUnary() {
            if (tokens[index] === "+") {
                index++;
                return parseUnary();
            }

            if (tokens[index] === "-") {
                index++;
                return -parseUnary();
            }

            return parsePostfix();
        }

        function parseTerm() {
            let value = parseUnary();

            while (
                tokens[index] === "*" ||
                tokens[index] === "/"
            ) {
                const operator = tokens[index++];

                const next = parseUnary();

                if (operator === "*") {
                    value *= next;
                } else {
                    value /= next;
                }
            }

            return value;
        }

        function parseExpression() {
            let value = parseTerm();

            while (
                tokens[index] === "+" ||
                tokens[index] === "-"
            ) {
                const operator = tokens[index++];

                const next = parseTerm();

                if (operator === "+") {
                    value += next;
                } else {
                    value -= next;
                }
            }

            return value;
        }

        const result = parseExpression();

        if (index !== tokens.length ||
            !Number.isFinite(result)) {
            throw new Error("Invalid calculation");
        }

        display.value = Number(result.toPrecision(12));

    } catch {
        display.value = "Error";
    }
}

// Keyboard support
document.addEventListener("keydown", function (event) {
    const key = event.key;

    if ("0123456789+-*/.%()".includes(key)) {
        appendValue(key);
    }

    else if (key === "Enter" || key === "=") {
        event.preventDefault();
        calculate();
    }

    else if (key === "Backspace") {
        event.preventDefault();
        deleteLast();
    }

    else if (key === "Escape") {
        clearDisplay();
    }
});
