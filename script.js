// 字符集定义
const CHARACTER_SETS = {
    uppercase: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
    lowercase: 'abcdefghijklmnopqrstuvwxyz',
    numbers: '0123456789',
    symbols: '!@#$%^&*()_+-=[]{}|;:,.<>?',
    similar: '0OIl1' // 相似字符
};

// DOM 元素
const elements = {
    passwordDisplay: document.getElementById('passwordDisplay'),
    lengthSlider: document.getElementById('lengthSlider'),
    lengthValue: document.getElementById('lengthValue'),
    includeUppercase: document.getElementById('includeUppercase'),
    includeLowercase: document.getElementById('includeLowercase'),
    includeNumbers: document.getElementById('includeNumbers'),
    includeSymbols: document.getElementById('includeSymbols'),
    excludeSimilar: document.getElementById('excludeSimilar'),
    generateBtn: document.getElementById('generateBtn'),
    generateMultipleBtn: document.getElementById('generateMultipleBtn'),
    copyBtn: document.getElementById('copyBtn'),
    toggleVisibility: document.getElementById('toggleVisibility'),
    visibilityIcon: document.getElementById('visibilityIcon'),
    copyIcon: document.getElementById('copyIcon'),
    copyMessage: document.getElementById('copyMessage'),
    strengthBar: document.getElementById('strengthBar'),
    strengthText: document.getElementById('strengthText'),
    multipleSection: document.getElementById('multipleSection'),
    multipleCount: document.getElementById('multipleCount'),
    multiplePasswords: document.getElementById('multiplePasswords'),
    copyAllBtn: document.getElementById('copyAllBtn')
};

// 状态
let isPasswordVisible = true;
let currentPassword = '';

// 初始化
function init() {
    // 长度滑块事件
    elements.lengthSlider.addEventListener('input', (e) => {
        elements.lengthValue.textContent = e.target.value;
    });

    // 生成按钮事件
    elements.generateBtn.addEventListener('click', generatePassword);
    elements.generateMultipleBtn.addEventListener('click', toggleMultipleSection);

    // 复制按钮事件
    elements.copyBtn.addEventListener('click', copyPassword);

    // 切换可见性
    elements.toggleVisibility.addEventListener('click', toggleVisibility);

    // 批量生成
    elements.copyAllBtn.addEventListener('click', copyAllPasswords);

    // 键盘快捷键：空格生成密码
    document.addEventListener('keydown', (e) => {
        if (e.code === 'Space' && e.target.tagName !== 'INPUT' && e.target.tagName !== 'TEXTAREA') {
            e.preventDefault();
            generatePassword();
        }
    });

    // 初始生成一个密码
    generatePassword();
}

// 获取可用的字符集
function getAvailableChars() {
    let chars = '';

    if (elements.includeUppercase.checked) {
        chars += CHARACTER_SETS.uppercase;
    }
    if (elements.includeLowercase.checked) {
        chars += CHARACTER_SETS.lowercase;
    }
    if (elements.includeNumbers.checked) {
        chars += CHARACTER_SETS.numbers;
    }
    if (elements.includeSymbols.checked) {
        chars += CHARACTER_SETS.symbols;
    }

    // 排除相似字符
    if (elements.excludeSimilar.checked && chars) {
        const similarChars = CHARACTER_SETS.similar.split('');
        chars = chars.split('').filter(char => !similarChars.includes(char)).join('');
    }

    return chars;
}

// 使用加密安全的随机数生成器
function getRandomInt(max) {
    const array = new Uint32Array(1);
    window.crypto.getRandomValues(array);
    return array[0] % max;
}

// 生成密码
function generatePassword() {
    const length = parseInt(elements.lengthSlider.value);
    const availableChars = getAvailableChars();

    if (!availableChars) {
        showError('请至少选择一种字符类型！');
        return;
    }

    let password = '';
    for (let i = 0; i < length; i++) {
        const randomIndex = getRandomInt(availableChars.length);
        password += availableChars[randomIndex];
    }

    currentPassword = password;
    displayPassword(password);
    updateStrength(password);
}

// 显示密码
function displayPassword(password) {
    if (isPasswordVisible) {
        elements.passwordDisplay.value = password;
        elements.passwordDisplay.type = 'text';
    } else {
        elements.passwordDisplay.value = '•'.repeat(password.length);
        elements.passwordDisplay.type = 'password';
    }
}

// 切换可见性
function toggleVisibility() {
    isPasswordVisible = !isPasswordVisible;
    
    if (isPasswordVisible) {
        elements.visibilityIcon.textContent = '👁️';
        elements.passwordDisplay.type = 'text';
        if (currentPassword) {
            elements.passwordDisplay.value = currentPassword;
        }
    } else {
        elements.visibilityIcon.textContent = '🙈';
        elements.passwordDisplay.type = 'password';
        if (currentPassword) {
            elements.passwordDisplay.value = '•'.repeat(currentPassword.length);
        }
    }
}

// 复制密码
async function copyPassword() {
    if (!currentPassword) {
        showError('请先生成密码！');
        return;
    }

    try {
        await navigator.clipboard.writeText(currentPassword);
        showCopyMessage();
        elements.copyIcon.textContent = '✓';
        setTimeout(() => {
            elements.copyIcon.textContent = '📋';
        }, 2000);
    } catch (err) {
        // 降级方案
        elements.passwordDisplay.select();
        document.execCommand('copy');
        showCopyMessage();
    }
}

// 显示复制消息
function showCopyMessage() {
    elements.copyMessage.classList.add('show');
    setTimeout(() => {
        elements.copyMessage.classList.remove('show');
    }, 2000);
}

// 计算密码强度
function calculateStrength(password) {
    let strength = 0;
    let feedback = [];

    // 长度评分
    if (password.length >= 12) {
        strength += 2;
    } else if (password.length >= 8) {
        strength += 1;
    } else {
        feedback.push('密码太短');
    }

    // 字符类型评分
    const hasUpper = /[A-Z]/.test(password);
    const hasLower = /[a-z]/.test(password);
    const hasNumber = /[0-9]/.test(password);
    const hasSymbol = /[!@#$%^&*()_+\-=\[\]{}|;:,.<>?]/.test(password);

    const typeCount = [hasUpper, hasLower, hasNumber, hasSymbol].filter(Boolean).length;
    strength += typeCount;

    // 复杂度评分（字符多样性）
    const uniqueChars = new Set(password).size;
    if (uniqueChars / password.length > 0.7) {
        strength += 1;
    }

    return { strength, feedback };
}

// 更新强度显示
function updateStrength(password) {
    if (!password) {
        elements.strengthBar.className = 'strength-fill';
        elements.strengthText.textContent = '-';
        return;
    }

    const { strength } = calculateStrength(password);
    
    elements.strengthBar.className = 'strength-fill';
    
    if (strength <= 3) {
        elements.strengthBar.classList.add('weak');
        elements.strengthText.textContent = '弱';
        elements.strengthText.style.color = 'var(--strength-weak)';
    } else if (strength <= 5) {
        elements.strengthBar.classList.add('medium');
        elements.strengthText.textContent = '中';
        elements.strengthText.style.color = 'var(--strength-medium)';
    } else {
        elements.strengthBar.classList.add('strong');
        elements.strengthText.textContent = '强';
        elements.strengthText.style.color = 'var(--strength-strong)';
    }
}

// 切换批量生成区域
function toggleMultipleSection() {
    const isHidden = elements.multipleSection.classList.contains('hidden');
    
    if (isHidden) {
        elements.multipleSection.classList.remove('hidden');
        generateMultiplePasswords();
    } else {
        elements.multipleSection.classList.add('hidden');
    }
}

// 生成多个密码
function generateMultiplePasswords() {
    const count = parseInt(elements.multipleCount.value) || 5;
    const length = parseInt(elements.lengthSlider.value);
    const availableChars = getAvailableChars();

    if (!availableChars) {
        showError('请至少选择一种字符类型！');
        return;
    }

    elements.multiplePasswords.innerHTML = '';

    for (let i = 0; i < count; i++) {
        let password = '';
        for (let j = 0; j < length; j++) {
            const randomIndex = getRandomInt(availableChars.length);
            password += availableChars[randomIndex];
        }

        const passwordItem = document.createElement('div');
        passwordItem.className = 'password-item';
        passwordItem.innerHTML = `
            <span class="password-item-text">${password}</span>
            <button class="password-item-copy" data-password="${password}">复制</button>
        `;
        
        const copyBtn = passwordItem.querySelector('.password-item-copy');
        copyBtn.addEventListener('click', async () => {
            try {
                await navigator.clipboard.writeText(password);
                copyBtn.textContent = '已复制';
                setTimeout(() => {
                    copyBtn.textContent = '复制';
                }, 1500);
            } catch (err) {
                // 降级方案
                const textArea = document.createElement('textarea');
                textArea.value = password;
                document.body.appendChild(textArea);
                textArea.select();
                document.execCommand('copy');
                document.body.removeChild(textArea);
                copyBtn.textContent = '已复制';
                setTimeout(() => {
                    copyBtn.textContent = '复制';
                }, 1500);
            }
        });

        elements.multiplePasswords.appendChild(passwordItem);
    }
}

// 复制所有密码
async function copyAllPasswords() {
    const passwordItems = elements.multiplePasswords.querySelectorAll('.password-item-text');
    if (passwordItems.length === 0) {
        showError('没有可复制的密码！');
        return;
    }

    const passwords = Array.from(passwordItems).map(item => item.textContent);
    const text = passwords.join('\n');

    try {
        await navigator.clipboard.writeText(text);
        showCopyMessage();
    } catch (err) {
        // 降级方案
        const textArea = document.createElement('textarea');
        textArea.value = text;
        document.body.appendChild(textArea);
        textArea.select();
        document.execCommand('copy');
        document.body.removeChild(textArea);
        showCopyMessage();
    }
}

// 显示错误消息
function showError(message) {
    // 简单的错误提示，可以后续优化
    alert(message);
}

// 监听数量输入变化
elements.multipleCount.addEventListener('change', () => {
    if (!elements.multipleSection.classList.contains('hidden')) {
        generateMultiplePasswords();
    }
});

// 监听配置变化，实时更新强度
[elements.lengthSlider, elements.includeUppercase, elements.includeLowercase, 
 elements.includeNumbers, elements.includeSymbols].forEach(element => {
    element.addEventListener('change', () => {
        if (currentPassword) {
            updateStrength(currentPassword);
        }
    });
});

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', init);
