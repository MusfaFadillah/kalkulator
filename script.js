// Menunggu DOM (HTML) selesai dimuat sebelum menjalankan skrip
document.addEventListener('DOMContentLoaded', () => {

    // (Improve): Menggunakan 'const' untuk variabel yang tidak akan di-assign ulang.
    const display = document.querySelector('.calculator-display');
    const keys = document.querySelector('.calculator-keys');

    // (Document): Objek 'calculator' untuk menyimpan state (status) saat ini.
    // Ini lebih bersih daripada menggunakan banyak variabel global.
    const calculator = {
        displayValue: '0',
        firstOperand: null,
        waitingForSecondOperand: false,
        operator: null,
    };

    /**
     * (Document): Fungsi untuk memperbarui layar display kalkulator.
     */
    function updateDisplay() {
        display.textContent = calculator.displayValue;
    }

    // Panggil sekali di awal untuk menampilkan '0'
    updateDisplay();

    /**
     * (Document): Fungsi untuk menangani input angka (digit).
     */
    function inputDigit(digit) {
        const { displayValue, waitingForSecondOperand } = calculator;

        if (waitingForSecondOperand === true) {
            // Jika kita baru saja menekan operator, angka baru akan
            // menggantikan display, bukan ditambahkan.
            calculator.displayValue = digit;
            calculator.waitingForSecondOperand = false;
        } else {
            // Menimpa '0' atau menambahkan ke angka yang ada
            calculator.displayValue = displayValue === '0' ? digit : displayValue + digit;
        }
    }

    /**
     * (Document): Fungsi untuk menangani input desimal (koma).
     */
    function inputDecimal(dot) {
        // Mencegah penambahan titik jika sudah ada
        if (!calculator.displayValue.includes(dot)) {
            calculator.displayValue += dot;
        }
    }

    /**
     * (Document): Fungsi untuk menangani pemilihan operator (+, -, *, /).
     */
    function handleOperator(nextOperator) {
        const { firstOperand, displayValue, operator } = calculator;
        const inputValue = parseFloat(displayValue);

        // Jika sudah ada operator dan sedang menunggu operand kedua,
        // ganti saja operatornya (misal: 5 * - 3, operator diganti dari * ke -)
        if (operator && calculator.waitingForSecondOperand)  {
            calculator.operator = nextOperator;
            return;
        }

        // Jika belum ada operand pertama, simpan angka saat ini sebagai operand pertama.
        if (firstOperand === null) {
            calculator.firstOperand = inputValue;
        } else if (operator) {
            // Jika sudah ada operand pertama DAN operator, lakukan perhitungan.
            const result = performCalculation[operator](firstOperand, inputValue);

            calculator.displayValue = String(result);
            calculator.firstOperand = result;
        }

        calculator.waitingForSecondOperand = true;
        calculator.operator = nextOperator;
    }

    /**
     * (Document): Objek untuk melakukan operasi perhitungan.
     * (Improve): Menggunakan object lookup lebih bersih daripada switch/case.
     */
    const performCalculation = {
        '/': (firstOperand, secondOperand) => firstOperand / secondOperand,
        '*': (firstOperand, secondOperand) => firstOperand * secondOperand,
        '+': (firstOperand, secondOperand) => firstOperand + secondOperand,
        '-': (firstOperand, secondOperand) => firstOperand - secondOperand,
        '=': (firstOperand, secondOperand) => secondOperand // Untuk tombol '=', hasilnya adalah operand kedua
    };

    /**
     * (Document): Fungsi untuk mereset kalkulator ke status awal.
     */
    function resetCalculator() {
        calculator.displayValue = '0';
        calculator.firstOperand = null;
        calculator.waitingForSecondOperand = false;
        calculator.operator = null;
    }


    // (Improve): Menggunakan Event Delegation.
    // Kita hanya memasang SATU event listener pada kontainer 'keys'.
    // Ini jauh lebih efisien daripada memasang listener di setiap tombol.
    keys.addEventListener('click', (event) => {
        const { target } = event; // 'target' adalah elemen yang diklik

        // Pastikan yang diklik adalah tombol
        if (!target.matches('button')) {
            return;
        }

        // Memeriksa kelas tombol untuk menentukan tipe aksi
        if (target.classList.contains('key--operator')) {
            handleOperator(target.value);
            updateDisplay();
            return;
        }

        if (target.classList.contains('key--decimal')) {
            inputDecimal(target.value);
            updateDisplay();
            return;
        }

        if (target.classList.contains('key--clear')) {
            resetCalculator();
            updateDisplay();
            return;
        }

        if (target.classList.contains('key--equal')) {
            handleOperator(target.value); // Tombol '=' diperlakukan sbg operator
            // Khusus untuk '=', kita reset state operator setelah menghitung
            calculator.waitingForSecondOperand = false;
            calculator.operator = null;
            updateDisplay();
            return;
        }

        // Jika bukan tombol di atas, pasti itu tombol angka (digit)
        inputDigit(target.value);
        updateDisplay();
    });
});
