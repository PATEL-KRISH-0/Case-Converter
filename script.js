class AdvancedCaseConverter {
    constructor() {
        this.history = [];
        this.initializeElements();
        this.bindEvents();
        this.loadTheme();
        this.updateStats();
        this.loadHistory();
    }

    initializeElements() {
        // Main elements
        this.inputText = document.getElementById('inputText');
        this.outputText = document.getElementById('outputText');
        this.fileInput = document.getElementById('fileInput');

        // Buttons
        this.themeToggle = document.getElementById('themeToggle');
        this.clearBtn = document.getElementById('clearBtn');
        this.pasteBtn = document.getElementById('pasteBtn');
        this.sampleBtn = document.getElementById('sampleBtn');
        this.copyBtn = document.getElementById('copyBtn');
        this.downloadBtn = document.getElementById('downloadBtn');
        this.clearOutputBtn = document.getElementById('clearOutputBtn');
        this.clearHistoryBtn = document.getElementById('clearHistoryBtn');
        this.uploadTrigger = document.getElementById('uploadTrigger');
        this.keyboardHelp = document.getElementById('keyboardHelp');
        this.flipBtn = document.getElementById('flipBtn');
        this.flipOutputBtn = document.getElementById('flipOutputBtn');

        // Modal elements
        this.modal = document.getElementById('findReplaceModal');
        this.modalClose = document.getElementById('modalClose');
        this.findText = document.getElementById('findText');
        this.replaceText = document.getElementById('replaceText');
        this.caseSensitive = document.getElementById('caseSensitive');
        this.globalReplace = document.getElementById('globalReplace');
        this.replaceBtn = document.getElementById('replaceBtn');

        // Keyboard modal
        this.keyboardModal = document.getElementById('keyboardModal');
        this.keyboardModalClose = document.getElementById('keyboardModalClose');

        // Stats
        this.charCount = document.getElementById('charCount');
        this.wordCount = document.getElementById('wordCount');
        this.lineCount = document.getElementById('lineCount');
        this.historyList = document.getElementById('historyList');

        // Tabs
        this.tabBtns = document.querySelectorAll('.tab-btn');
        this.tabContents = document.querySelectorAll('.tab-content');

        // Toast container
        this.toastContainer = document.getElementById('toastContainer');
    }

    bindEvents() {
        // Input events
        this.inputText.addEventListener('input', () => this.updateStats());

        // File upload
        this.fileInput.addEventListener('change', (e) => this.handleFileUpload(e));
        this.uploadTrigger.addEventListener('click', () => this.fileInput.click());

        // Drag and drop on converter tab
        const converterTab = document.querySelector('[data-content="converter"]');
        converterTab.addEventListener('dragover', (e) => this.handleDragOver(e));
        converterTab.addEventListener('dragleave', (e) => this.handleDragLeave(e));
        converterTab.addEventListener('drop', (e) => this.handleDrop(e));

        // Button events
        this.themeToggle.addEventListener('click', () => this.toggleTheme());
        this.clearBtn.addEventListener('click', () => this.clearInput());
        this.pasteBtn.addEventListener('click', () => this.pasteFromClipboard());
        this.sampleBtn.addEventListener('click', () => this.loadSampleText());
        this.copyBtn.addEventListener('click', () => this.copyToClipboard());
        this.downloadBtn.addEventListener('click', () => this.downloadText());
        this.clearOutputBtn.addEventListener('click', () => this.clearOutput());
        this.clearHistoryBtn.addEventListener('click', () => this.clearHistory());
        this.keyboardHelp.addEventListener('click', () => this.showKeyboardModal());
        this.flipBtn.addEventListener('click', () => this.flipOutputToInput());
        this.flipOutputBtn.addEventListener('click', () => this.flipOutputToInput());

        // Tab events
        this.tabBtns.forEach(btn => {
            btn.addEventListener('click', (e) => this.switchTab(e.target.dataset.tab));
        });

        // Option buttons
        document.querySelectorAll('.option-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.handleAction(e));
        });

        // Modal events
        this.modalClose.addEventListener('click', () => this.closeModal());
        this.replaceBtn.addEventListener('click', () => this.performReplace());
        this.modal.addEventListener('click', (e) => {
            if (e.target === this.modal) this.closeModal();
        });

        // Keyboard modal events
        this.keyboardModalClose.addEventListener('click', () => this.closeKeyboardModal());
        this.keyboardModal.addEventListener('click', (e) => {
            if (e.target === this.keyboardModal) this.closeKeyboardModal();
        });

        // History events
        this.historyList.addEventListener('click', (e) => this.handleHistoryClick(e));

        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => this.handleKeyboard(e));

        // Auto-save functionality
        setInterval(() => this.autoSave(), 30000);
    }

    // Theme Management
    toggleTheme() {
        const currentTheme = document.documentElement.getAttribute('data-theme');
        const newTheme = currentTheme === 'light' ? 'dark' : 'light';
        
        document.documentElement.setAttribute('data-theme', newTheme);
        localStorage.setItem('theme', newTheme);
        
        const icon = this.themeToggle.querySelector('i');
        icon.className = newTheme === 'light' ? 'ri-sun-line' : 'ri-moon-line';
        
        this.showToast('Theme switched to ' + newTheme + ' mode', 'success');
    }

    loadTheme() {
        const savedTheme = localStorage.getItem('theme') || 'dark';
        document.documentElement.setAttribute('data-theme', savedTheme);
        
        const icon = this.themeToggle.querySelector('i');
        icon.className = savedTheme === 'light' ? 'ri-sun-line' : 'ri-moon-line';
    }

    // File Handling
    handleFileUpload(event) {
        const files = Array.from(event.target.files);
        this.processFiles(files);
    }

    handleDragOver(event) {
        event.preventDefault();
        event.stopPropagation();
        event.currentTarget.style.opacity = '0.7';
    }

    handleDragLeave(event) {
        event.preventDefault();
        event.stopPropagation();
        event.currentTarget.style.opacity = '1';
    }

    handleDrop(event) {
        event.preventDefault();
        event.stopPropagation();
        event.currentTarget.style.opacity = '1';

        const files = Array.from(event.dataTransfer.files);
        this.processFiles(files);
    }

    processFiles(files) {
        if (files.length === 0) return;
        
        let combinedText = '';
        let filesProcessed = 0;
        
        files.forEach(file => {
            if (this.isValidFile(file)) {
                const reader = new FileReader();
                reader.onload = (e) => {
                    combinedText += e.target.result + '\n\n';
                    filesProcessed++;
                    
                    if (filesProcessed === files.length) {
                        this.inputText.value = combinedText.trim();
                        this.updateStats();
                        this.showToast(`${files.length} file(s) loaded successfully`, 'success');
                    }
                };
                reader.readAsText(file);
            } else {
                this.showToast(`File "${file.name}" is not supported`, 'error');
            }
        });
    }

    isValidFile(file) {
        const validTypes = ['text/plain', 'text/csv', 'application/json'];
        const validExtensions = ['.txt', '.csv', '.json'];
        
        return validTypes.includes(file.type) || 
               validExtensions.some(ext => file.name.toLowerCase().endsWith(ext));
    }

    // Text Operations
    handleAction(event) {
        const action = event.target.getAttribute('data-action');
        const toggle = event.target.getAttribute('data-toggle');
        
        if (toggle === 'modal') {
            this.openModal(action);
            return;
        }
        
        const inputValue = this.inputText.value;
        if (!inputValue.trim()) {
            this.showToast('Please enter some text first', 'warning');
            return;
        }
        
        let result;
        try {
            result = this.performAction(action, inputValue);
            this.outputText.value = result;
            this.addToHistory(action, inputValue, result);
        } catch (error) {
            this.showToast('Error processing text: ' + error.message, 'error');
        }
    }

    performAction(action, text) {
        switch (action) {
            // Case conversions
            case 'uppercase':
                return text.toUpperCase();
            case 'lowercase':
                return text.toLowerCase();
            case 'titlecase':
                return this.toTitleCase(text);
            case 'sentencecase':
                return this.toSentenceCase(text);
            case 'camelcase':
                return this.toCamelCase(text);
            case 'pascalcase':
                return this.toPascalCase(text);
            case 'snakecase':
                return this.toSnakeCase(text);
            case 'kebabcase':
                return this.toKebabCase(text);
            case 'constantcase':
                return this.toConstantCase(text);
            case 'dotcase':
                return this.toDotCase(text);
            case 'pathcase':
                return this.toPathCase(text);
            case 'headercase':
                return this.toHeaderCase(text);
            case 'alternatingcase':
                return this.toAlternatingCase(text);
            case 'inversecase':
                return this.toInverseCase(text);
            case 'spongebobcase':
                return this.toSpongebobCase(text);

            // Text processing
            case 'removespaces':
                return text.replace(/\s+/g, ' ').trim();
            case 'removelinebreaks':
                return text.replace(/\r?\n/g, ' ').replace(/\s+/g, ' ').trim();
            case 'addlinenumbers':
                return this.addLineNumbers(text);
            case 'reverse':
                return text.split('').reverse().join('');
            case 'removespecial':
                return text.replace(/[^a-zA-Z0-9\s]/g, '');
            case 'removeduplicates':
                return this.removeDuplicateLines(text);
            case 'sortlines':
                return this.sortLines(text);
            case 'randomizelines':
                return this.randomizeLines(text);
            case 'trim':
                return text.trim();
            case 'countwords':
                return this.countWords(text);
            case 'wraplines':
                return this.wrapLines(text, 80);

            // Encoding/Decoding
            case 'base64encode':
                return btoa(unescape(encodeURIComponent(text)));
            case 'base64decode':
                return decodeURIComponent(escape(atob(text)));
            case 'urlencode':
                return encodeURIComponent(text);
            case 'urldecode':
                return decodeURIComponent(text);
            case 'htmlencode':
                return this.htmlEncode(text);
            case 'htmldecode':
                return this.htmlDecode(text);
            
            // Extraction
            case 'extractemails':
                return this.extractEmails(text);
            case 'extracturls':
                return this.extractUrls(text);
            case 'extractnumbers':
                return this.extractNumbers(text);
            case 'wordfrequency':
                return this.getWordFrequency(text);
            case 'generatestats':
                return this.generateTextStats(text);
            
            default:
                throw new Error('Unknown action: ' + action);
        }
    }

    // Case conversion methods
    toTitleCase(text) {
        return text.replace(/\w\S*/g, txt => 
            txt.charAt(0).toUpperCase() + txt.substr(1).toLowerCase()
        );
    }

    toSentenceCase(text) {
        return text.charAt(0).toUpperCase() + text.slice(1).toLowerCase();
    }

    toCamelCase(text) {
        return text.replace(/(?:^\w|[A-Z]|\b\w)/g, (word, index) => 
            index === 0 ? word.toLowerCase() : word.toUpperCase()
        ).replace(/\s+/g, '');
    }

    toPascalCase(text) {
        return text.replace(/(?:^\w|[A-Z]|\b\w)/g, word => 
            word.toUpperCase()
        ).replace(/\s+/g, '');
    }

    toSnakeCase(text) {
        return text.replace(/\W+/g, ' ')
            .split(/ |\B(?=[A-Z])/)
            .map(word => word.toLowerCase())
            .join('_');
    }

    toKebabCase(text) {
        return text.replace(/\W+/g, ' ')
            .split(/ |\B(?=[A-Z])/)
            .map(word => word.toLowerCase())
            .join('-');
    }

    toConstantCase(text) {
        return this.toSnakeCase(text).toUpperCase();
    }

    toDotCase(text) {
        return text.replace(/\W+/g, ' ')
            .split(/ |\B(?=[A-Z])/)
            .map(word => word.toLowerCase())
            .join('.');
    }

    toPathCase(text) {
        return text.replace(/\W+/g, ' ')
            .split(/ |\B(?=[A-Z])/)
            .map(word => word.toLowerCase())
            .join('/');
    }

    toHeaderCase(text) {
        return text.replace(/\W+/g, ' ')
            .split(/ |\B(?=[A-Z])/)
            .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
            .join('-');
    }

    toAlternatingCase(text) {
        return text.split('').map((char, index) =>
            index % 2 === 0 ? char.toLowerCase() : char.toUpperCase()
        ).join('');
    }

    toInverseCase(text) {
        return text.split('').map(char => {
            if (char === char.toUpperCase()) {
                return char.toLowerCase();
            } else if (char === char.toLowerCase()) {
                return char.toUpperCase();
            }
            return char;
        }).join('');
    }

    toSpongebobCase(text) {
        return text.split('').map(() =>
            Math.random() > 0.5 ? text[text.split('').indexOf(text)].toUpperCase() : text[text.split('').indexOf(text)].toLowerCase()
        ).join('');
    }

    // Text processing methods
    addLineNumbers(text) {
        return text.split('\n').map((line, index) => 
            `${(index + 1).toString().padStart(3, ' ')}. ${line}`
        ).join('\n');
    }

    removeDuplicateLines(text) {
        const lines = text.split('\n');
        return [...new Set(lines)].join('\n');
    }

    sortLines(text) {
        return text.split('\n').sort().join('\n');
    }

    randomizeLines(text) {
        const lines = text.split('\n');
        for (let i = lines.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [lines[i], lines[j]] = [lines[j], lines[i]];
        }
        return lines.join('\n');
    }

    countWords(text) {
        const words = text.match(/\b\w+\b/g) || [];
        const chars = text.length;
        const charsNoSpaces = text.replace(/\s/g, '').length;
        const lines = text.split('\n').length;
        return `Words: ${words.length}\nCharacters: ${chars}\nCharacters (no spaces): ${charsNoSpaces}\nLines: ${lines}`;
    }

    wrapLines(text, width = 80) {
        const words = text.split(' ');
        const lines = [];
        let currentLine = '';

        words.forEach(word => {
            if ((currentLine + word).length > width) {
                if (currentLine) lines.push(currentLine.trim());
                currentLine = word + ' ';
            } else {
                currentLine += word + ' ';
            }
        });

        if (currentLine) lines.push(currentLine.trim());
        return lines.join('\n');
    }

    // Encoding methods
    htmlEncode(text) {
        return text
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    htmlDecode(text) {
        return text
            .replace(/&amp;/g, '&')
            .replace(/&lt;/g, '<')
            .replace(/&gt;/g, '>')
            .replace(/&quot;/g, '"')
            .replace(/&#39;/g, "'");
    }

    // Extraction methods
    extractEmails(text) {
        const emailRegex = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/g;
        const emails = text.match(emailRegex) || [];
        return emails.join('\n');
    }

    extractUrls(text) {
        const urlRegex = /https?:\/\/(www\.)?[-a-zA-Z0-9@:%._\+~#=]{1,256}\.[a-zA-Z0-9()]{1,6}\b([-a-zA-Z0-9()@:%_\+.~#?&//=]*)/g;
        const urls = text.match(urlRegex) || [];
        return urls.join('\n');
    }

    extractNumbers(text) {
        const numberRegex = /\b\d+(\.\d+)?\b/g;
        const numbers = text.match(numberRegex) || [];
        return numbers.join('\n');
    }

    getWordFrequency(text) {
        const words = text.toLowerCase().match(/\b\w+\b/g) || [];
        const frequency = {};
        
        words.forEach(word => {
            frequency[word] = (frequency[word] || 0) + 1;
        });
        
        return Object.entries(frequency)
            .sort((a, b) => b[1] - a[1])
            .map(([word, count]) => `${word}: ${count}`)
            .join('\n');
    }

    generateTextStats(text) {
        const chars = text.length;
        const charsNoSpaces = text.replace(/\s/g, '').length;
        const words = text.match(/\b\w+\b/g) || [];
        const lines = text.split('\n').length;
        const paragraphs = text.split(/\n\s*\n/).filter(p => p.trim()).length;
        const sentences = text.split(/[.!?]+/).filter(s => s.trim()).length;
        const averageWordsPerSentence = sentences > 0 ? (words.length / sentences).toFixed(1) : 0;
        const readingTime = Math.ceil(words.length / 200);
        
        return `Text Statistics:
Characters: ${chars}
Characters (no spaces): ${charsNoSpaces}
Words: ${words.length}
Lines: ${lines}
Paragraphs: ${paragraphs}
Sentences: ${sentences}
Average words per sentence: ${averageWordsPerSentence}
Estimated reading time: ${readingTime} minute(s)`;
    }

    // Modal handling
    openModal(action) {
        if (action === 'findreplace') {
            this.modal.classList.add('show');
        }
    }

    closeModal() {
        this.modal.classList.remove('show');
        this.findText.value = '';
        this.replaceText.value = '';
        this.caseSensitive.checked = false;
        this.globalReplace.checked = false;
    }

    showKeyboardModal() {
        this.keyboardModal.classList.add('show');
    }

    closeKeyboardModal() {
        this.keyboardModal.classList.remove('show');
    }

    switchTab(tabName) {
        this.tabBtns.forEach(btn => {
            if (btn.dataset.tab === tabName) {
                btn.classList.add('active');
            } else {
                btn.classList.remove('active');
            }
        });

        this.tabContents.forEach(content => {
            if (content.dataset.content === tabName) {
                content.classList.add('active');
            } else {
                content.classList.remove('active');
            }
        });
    }

    performReplace() {
        const findValue = this.findText.value;
        const replaceValue = this.replaceText.value;
        const caseSensitive = this.caseSensitive.checked;
        const globalReplace = this.globalReplace.checked;
        
        if (!findValue) {
            this.showToast('Please enter text to find', 'warning');
            return;
        }
        
        let text = this.inputText.value;
        let flags = globalReplace ? 'g' : '';
        if (!caseSensitive) flags += 'i';
        
        try {
            const regex = new RegExp(findValue.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), flags);
            const result = text.replace(regex, replaceValue);
            
            this.outputText.value = result;
            this.addToHistory('findreplace', text, result);
            this.closeModal();
            
            const matches = (text.match(new RegExp(findValue.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi')) || []).length;
            this.showToast(`Replaced ${matches} occurrence(s)`, 'success');
        } catch (error) {
            this.showToast('Invalid find pattern', 'error');
        }
    }

    // Utility methods
    updateStats() {
        const text = this.inputText.value;
        const chars = text.length;
        const words = text.trim() ? text.match(/\b\w+\b/g)?.length || 0 : 0;
        const lines = text ? text.split('\n').length : 0;
        
        this.charCount.textContent = `${chars} character${chars !== 1 ? 's' : ''}`;
        this.wordCount.textContent = `${words} word${words !== 1 ? 's' : ''}`;
        this.lineCount.textContent = `${lines} line${lines !== 1 ? 's' : ''}`;
    }

    clearInput() {
        this.inputText.value = '';
        this.updateStats();
        this.showToast('Input cleared', 'success');
    }

    async pasteFromClipboard() {
        try {
            const text = await navigator.clipboard.readText();
            this.inputText.value = text;
            this.updateStats();
            this.showToast('Text pasted from clipboard', 'success');
        } catch (error) {
            this.showToast('Failed to paste from clipboard', 'error');
        }
    }

    loadSampleText() {
        const sampleText = `Welcome to the Advanced Case Converter!

This is a sample text that demonstrates various text processing capabilities. You can convert this text to different cases like camelCase, snake_case, kebab-case, and many more.

Features include:
- Multiple case conversions
- Text processing utilities
- File upload and download
- Encoding and decoding
- Text analysis and statistics

Try different conversion options to see how they work!

Contact us at support@example.com or visit https://example.com for more information.

Some numbers: 123, 456.78, 999`;

        this.inputText.value = sampleText;
        this.updateStats();
        this.showToast('Sample text loaded', 'success');
    }

    async copyToClipboard() {
        const text = this.outputText.value;
        if (!text) {
            this.showToast('No output to copy', 'warning');
            return;
        }
        
        try {
            await navigator.clipboard.writeText(text);
            this.showToast('Output copied to clipboard', 'success');
        } catch (error) {
            this.showToast('Failed to copy to clipboard', 'error');
        }
    }

    downloadText() {
        const text = this.outputText.value;
        if (!text) {
            this.showToast('No output to download', 'warning');
            return;
        }
        
        const blob = new Blob([text], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'converted-text.txt';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        
        this.showToast('File downloaded', 'success');
    }

    clearOutput() {
        this.outputText.value = '';
        this.showToast('Output cleared', 'success');
    }

    flipOutputToInput() {
        const outputValue = this.outputText.value;
        if (!outputValue.trim()) {
            this.showToast('No output to flip', 'warning');
            return;
        }
        this.inputText.value = outputValue;
        this.outputText.value = '';
        this.updateStats();
        this.showToast('Output flipped to input', 'success');
    }

    // History management
    addToHistory(action, input, output) {
        const historyItem = {
            action,
            input: input.substring(0, 50) + (input.length > 50 ? '...' : ''),
            output: output.substring(0, 50) + (output.length > 50 ? '...' : ''),
            fullOutput: output,
            timestamp: new Date().toLocaleTimeString()
        };
        
        this.history.unshift(historyItem);
        if (this.history.length > 50) {
            this.history = this.history.slice(0, 50);
        }
        
        this.renderHistory();
    }

    renderHistory() {
        if (this.history.length === 0) {
            this.historyList.innerHTML = '<p class="history-empty">No conversions yet</p>';
            return;
        }
        
        this.historyList.innerHTML = this.history.map((item, index) => `
            <div class="history-item" data-index="${index}">
                <div class="history-action">${this.formatActionName(item.action)}</div>
                <div class="history-preview">${item.input} → ${item.output}</div>
                <div class="history-time">${item.timestamp}</div>
            </div>
        `).join('');
    }

    formatActionName(action) {
        return action.replace(/([A-Z])/g, ' $1')
            .replace(/^./, str => str.toUpperCase())
            .replace(/case$/, ' Case');
    }

    handleHistoryClick(event) {
        const historyItem = event.target.closest('.history-item');
        if (historyItem) {
            const index = parseInt(historyItem.dataset.index);
            const item = this.history[index];
            this.outputText.value = item.fullOutput;
            this.showToast('History item restored', 'success');
        }
    }

    clearHistory() {
        this.history = [];
        this.renderHistory();
        this.showToast('History cleared', 'success');
    }

    // Keyboard shortcuts
    handleKeyboard(event) {
        if (event.ctrlKey || event.metaKey) {
            switch (event.key) {
                case 'Enter':
                    event.preventDefault();
                    this.copyToClipboard();
                    break;
                case 'l':
                    event.preventDefault();
                    this.clearInput();
                    break;
                case 'u':
                    event.preventDefault();
                    if (this.inputText.value) {
                        this.handleActionByKey('uppercase');
                    }
                    break;
                case 's':
                    event.preventDefault();
                    this.downloadText();
                    break;
                case 'f':
                    event.preventDefault();
                    this.openModal('findreplace');
                    break;
                case 'v':
                    if (event.target === document.body) {
                        event.preventDefault();
                        this.pasteFromClipboard();
                    }
                    break;
            }
        }
        
        if (event.ctrlKey && event.shiftKey && event.key === 'T') {
            event.preventDefault();
            this.toggleTheme();
        }
        
        if (event.key === 'Escape') {
            this.closeModal();
            this.closeKeyboardModal();
        }

        if (event.key === '?' && !event.ctrlKey && !event.metaKey) {
            const activeElement = document.activeElement;
            if (activeElement.tagName !== 'INPUT' && activeElement.tagName !== 'TEXTAREA') {
                event.preventDefault();
                this.showKeyboardModal();
            }
        }
        
        // Quick conversion shortcuts
        if (event.altKey) {
            switch (event.key) {
                case '1':
                    event.preventDefault();
                    this.handleActionByKey('camelcase');
                    break;
                case '2':
                    event.preventDefault();
                    this.handleActionByKey('pascalcase');
                    break;
                case '3':
                    event.preventDefault();
                    this.handleActionByKey('snakecase');
                    break;
                case '4':
                    event.preventDefault();
                    this.handleActionByKey('kebabcase');
                    break;
            }
        }
    }

    handleActionByKey(action) {
        const inputValue = this.inputText.value;
        if (!inputValue.trim()) {
            this.showToast('Please enter some text first', 'warning');
            return;
        }
        
        try {
            const result = this.performAction(action, inputValue);
            this.outputText.value = result;
            this.addToHistory(action, inputValue, result);
        } catch (error) {
            this.showToast('Error processing text: ' + error.message, 'error');
        }
    }

    // Auto-save and persistence
    autoSave() {
        const data = {
            inputText: this.inputText.value,
            outputText: this.outputText.value,
            history: this.history,
            timestamp: new Date().toISOString()
        };
        localStorage.setItem('caseConverter_autoSave', JSON.stringify(data));
    }

    loadHistory() {
        try {
            const saved = localStorage.getItem('caseConverter_autoSave');
            if (saved) {
                const data = JSON.parse(saved);
                this.history = data.history || [];
                this.renderHistory();
                
                // Optionally restore last session
                if (data.inputText && !this.inputText.value) {
                    this.inputText.value = data.inputText;
                    this.updateStats();
                }
            }
        } catch (error) {
            console.warn('Failed to load saved data:', error);
        }
    }

    // Toast notifications
    showToast(message, type = 'success') {
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        
        const icon = type === 'success' ? 'ri-check-line' : 
                    type === 'error' ? 'ri-error-warning-line' : 
                    'ri-information-line';
        
        toast.innerHTML = `
            <i class="${icon}"></i>
            <span>${message}</span>
        `;
        
        this.toastContainer.appendChild(toast);
        
        setTimeout(() => {
            toast.remove();
        }, 3000);
    }
}

// Initialize the application
document.addEventListener('DOMContentLoaded', () => {
    new AdvancedCaseConverter();
});