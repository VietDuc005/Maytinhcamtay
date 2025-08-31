class CasioFX580 {
            constructor() {
                this.display = '0';
                this.inputExpression = '';
                this.memory = 0;
                this.angleMode = 'DEG'; // DEG, RAD, GRA
                this.mode = 'COMP';
                this.lastResult = 0;
                this.waitingForInput = false;
                this.updateDisplay();
            }

            updateDisplay() {
                document.getElementById('resultLine').textContent = this.display;
                document.getElementById('inputLine').textContent = this.inputExpression;
                document.getElementById('angleMode').textContent = this.angleMode;
                document.getElementById('modeIndicator').textContent = this.mode;
                
                const memoryStatus = document.getElementById('memoryStatus');
                if (this.memory !== 0) {
                    memoryStatus.style.display = 'inline';
                } else {
                    memoryStatus.style.display = 'none';
                }
            }

            insertNumber(num) {
                if (this.waitingForInput) {
                    this.display = num;
                    this.inputExpression = num;
                    this.waitingForInput = false;
                } else {
                    if (this.display === '0' && num !== '.') {
                        this.display = num;
                        this.inputExpression = num;
                    } else {
                        this.display += num;
                        this.inputExpression += num;
                    }
                }
                this.updateDisplay();
            }

            insertOperator(op) {
                if (this.waitingForInput) {
                    this.inputExpression = this.display + op;
                    this.waitingForInput = false;
                } else {
                    this.inputExpression += op;
                }
                this.display = this.inputExpression;
                this.updateDisplay();
            }

            insertFunction(func) {
                if (this.waitingForInput) {
                    this.inputExpression = func;
                    this.waitingForInput = false;
                } else {
                    this.inputExpression += func;
                }
                this.display = this.inputExpression;
                this.updateDisplay();
            }

            insertConstant(constant) {
                let value;
                switch (constant) {
                    case 'π':
                        value = 'π';
                        break;
                    case 'e':
                        value = 'e';
                        break;
                    default:
                        return;
                }
                
                if (this.waitingForInput) {
                    this.display = value;
                    this.inputExpression = value;
                    this.waitingForInput = false;
                } else {
                    this.display += value;
                    this.inputExpression += value;
                }
                this.updateDisplay();
            }

            calculate() {
                try {
                    let expression = this.inputExpression;
                    
                    // Thay thế các hằng số
                    expression = expression.replace(/π/g, Math.PI);
                    expression = expression.replace(/e/g, Math.E);
                    
                    // Thay thế các hàm
                    expression = this.replaceFunctions(expression);
                    
                    // Thay thế các toán tử
                    expression = expression.replace(/×/g, '*');
                    expression = expression.replace(/÷/g, '/');
                    expression = expression.replace(/\^/g, '**');
                    
                    // Xử lý EXP (ký hiệu khoa học)
                    expression = expression.replace(/E/g, 'e');
                    
                    const result = eval(expression);
                    
                    if (isNaN(result) || !isFinite(result)) {
                        this.display = 'Math ERROR';
                    } else {
                        this.lastResult = result;
                        this.display = this.formatNumber(result);
                    }
                    
                    this.waitingForInput = true;
                    
                } catch (error) {
                    this.display = 'Syntax ERROR';
                    this.waitingForInput = true;
                }
                
                this.updateDisplay();
            }

            replaceFunctions(expression) {
                const angleConversion = this.angleMode === 'DEG' ? '* Math.PI / 180' : 
                                      this.angleMode === 'GRA' ? '* Math.PI / 200' : '';
                
                // Hàm lượng giác
                expression = expression.replace(/sin\(/g, `Math.sin(${angleConversion ? '(' : ''}`);
                expression = expression.replace(/cos\(/g, `Math.cos(${angleConversion ? '(' : ''}`);
                expression = expression.replace(/tan\(/g, `Math.tan(${angleConversion ? '(' : ''}`);
                
                if (angleConversion) {
                    // Thêm dấu đóng ngoặc và chuyển đổi góc
                    expression = expression.replace(/Math\.sin\(/g, 'Math.sin(');
                    expression = expression.replace(/Math\.cos\(/g, 'Math.cos(');
                    expression = expression.replace(/Math\.tan\(/g, 'Math.tan(');
                    
                    // Tìm và thay thế các hàm lượng giác với chuyển đổi góc
                    expression = expression.replace(/(Math\.(sin|cos|tan))\(([^)]+)\)/g, 
                        `$1($3 ${angleConversion})`);
                }
                
                // Các hàm khác
                expression = expression.replace(/ln\(/g, 'Math.log(');
                expression = expression.replace(/log\(/g, 'Math.log10(');
                expression = expression.replace(/√\(/g, 'Math.sqrt(');
                expression = expression.replace(/1\/\(/g, '(1/(');
                
                return expression;
            }

            formatNumber(num) {
                if (Math.abs(num) >= 1e10 || (Math.abs(num) < 1e-6 && num !== 0)) {
                    return num.toExponential(6);
                }
                
                let rounded = Math.round(num * 1000000000) / 1000000000;
                return rounded.toString();
            }

            toggleSign() {
                if (this.display !== '0' && this.display !== 'Math ERROR' && this.display !== 'Syntax ERROR') {
                    if (this.waitingForInput) {
                        this.display = this.display.charAt(0) === '-' ? 
                            this.display.slice(1) : '-' + this.display;
                        this.inputExpression = this.display;
                    } else {
                        this.inputExpression = '(-' + this.inputExpression + ')';
                        this.display = this.inputExpression;
                    }
                    this.updateDisplay();
                }
            }

            clearAll() {
                this.display = '0';
                this.inputExpression = '';
                this.waitingForInput = false;
                this.updateDisplay();
            }

            deleteLast() {
                if (this.inputExpression.length > 0 && !this.waitingForInput) {
                    this.inputExpression = this.inputExpression.slice(0, -1);
                    this.display = this.inputExpression || '0';
                } else {
                    this.display = '0';
                    this.inputExpression = '';
                    this.waitingForInput = false;
                }
                this.updateDisplay();
            }

            toggleAngleMode() {
                const modes = ['DEG', 'RAD', 'GRA'];
                const currentIndex = modes.indexOf(this.angleMode);
                this.angleMode = modes[(currentIndex + 1) % modes.length];
                this.updateDisplay();
            }

            setMode(mode) {
                this.mode = mode;
                this.updateDisplay();
            }

            memoryStore() {
                try {
                    this.memory = parseFloat(this.display);
                    this.updateDisplay();
                } catch (error) {
                    // Không làm gì nếu không thể lưu
                }
            }

            memoryRecall() {
                this.display = this.formatNumber(this.memory);
                this.inputExpression = this.display;
                this.waitingForInput = true;
                this.updateDisplay();
            }
        }

        // Khởi tạo máy tính
        const calculator = new CasioFX580();

        // Các hàm global
        function insertNumber(num) {
            calculator.insertNumber(num);
        }

        function insertOperator(op) {
            calculator.insertOperator(op);
        }

        function insertFunction(func) {
            calculator.insertFunction(func);
        }

        function insertConstant(constant) {
            calculator.insertConstant(constant);
        }

        function calculate() {
            calculator.calculate();
        }

        function toggleSign() {
            calculator.toggleSign();
        }

        function clearAll() {
            calculator.clearAll();
        }

        function deleteLast() {
            calculator.deleteLast();
        }

        function toggleAngleMode() {
            calculator.toggleAngleMode();
        }

        function setMode(mode) {
            calculator.setMode(mode);
        }

        function memoryStore() {
            calculator.memoryStore();
        }

        function memoryRecall() {
            calculator.memoryRecall();
        }

        // Hỗ trợ bàn phím
        document.addEventListener('keydown', function(event) {
            const key = event.key;
            
            if (key >= '0' && key <= '9' || key === '.') {
                insertNumber(key);
            } else if (key === '+' || key === '-' || key === '*' || key === '/') {
                insertOperator(key);
            } else if (key === 'Enter' || key === '=') {
                event.preventDefault();
                calculate();
            } else if (key === 'Escape') {
                clearAll();
            } else if (key === 'Backspace') {
                deleteLast();
            } else if (key === '(') {
                insertOperator('(');
            } else if (key === ')') {
                insertOperator(')');
            }
        });

        // Ngăn chặn hành vi mặc định
        document.addEventListener('keydown', function(event) {
            if (event.key === 'Enter' || event.key === 'Backspace') {
                event.preventDefault();
            }
        });