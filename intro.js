// ==========================
// 🔹 SESSION CHECK (ANTI LOOP)
// ==========================
if (sessionStorage.getItem("visited")) {
    window.location.href = "index.html";
}

const body = document.getElementById('introBody');
const enterBtn = document.getElementById('introEnter');

let idx = 0;


const FS = {
    "~": {
        "about.txt": `Name  : Andi
Role  : Server & Network Engineer
Focus : Infrastructure, Storage, Networking`,

        "skills.json": JSON.stringify({
            networking: ["Cisco", "Fortigate", "Routing", "Switching"],
            storage: ["Ceph", "TrueNAS", "MinIO"],
            monitoring: ["Zabbix", "Grafana", "CheckMK", "NiTO"],
            virtualization: ["Proxmox", "Docker", "VMWare ESXi"]
        }, null, 2),

        "projects": {
            "homelab.txt": "Personal lab with Proxmox + Ceph cluster",
            "monitoring.txt": "Zabbix monitoring system"
        },

        "contact.sh": "echo 'email: andiihp69@gmail.com'"
    }
};

// ==========================
// 🔹 INTRO ANIMATION (KEEP)
// ==========================
const lines = [
    { type: 'cmd', text: 'sudo apt update -y' },
    { type: 'out', text: 'Initializing portfolio...' },
    { type: 'out', text: '<span class="i-key">user</span>: <span class="i-val">Andi</span>' },
    { type: 'out', text: '<span class="i-key">role</span>: <span class="i-val">Server &amp; Network Engineer</span>' },
    { type: 'out', text: '<span class="i-key">company</span>: <span class="i-val">PT Pundi Mas Berjaya</span>' },
    { type: 'out', text: '<span class="i-key">stack</span>: <span class="i-val">· TrueNAS · Zabbix · VMWare ESXi · Cisco · Proxmox</span>' },
    { type: 'out', text: '<span class="i-dim">Reading package lists... Done</span>' },
    { type: 'out', text: '<span class="i-dim">Building dependency tree</span>' },
    { type: 'out', text: '<span class="i-dim">Reading state information... Done</span>' },
];

function addLine(l, cb) {
    const el = document.createElement('div');
    el.className = 'i-line';

    if (l.type === 'cmd') {
        el.innerHTML = `<span class="i-prompt">andi@lab~$ </span><span class="i-cmd">${l.text}</span>`;
    } else {
        el.innerHTML = `<span class="i-out">${l.text}</span>`;
    }

    body.appendChild(el);

    requestAnimationFrame(() => {
        requestAnimationFrame(() => el.classList.add('show'));
    });

    setTimeout(cb, 320);
}

// ==========================
// 🔹 SHELL ENGINE
// ==========================
const FILES = ["about.txt", "projects/", "skills.json", "contact.sh"];

let history = [];
let historyIndex = -1;

// const COMMANDS = [
//     "help", "ls", "whoami", "clear",
//     "open portfolio", "apt install", "ping", 
//     "tree", "cat"
// ];
const COMMANDS = [
    "help", "ls", "whoami", "clear", "ping", 
    "tree", "cat"
];

// ==========================
// 🔹 COMMAND HANDLER
// ==========================
function runCommand(cmd) {
    cmd = cmd.trim();
    if (!cmd) return "";

    // ===== BASIC =====
    if (cmd === "help") {
        return `
Available:
cd ls cat tree less 
whoami clear ping
        `;
    }

    if (cmd === "ls") {
        return FILES.join("    ");
    }

    if (cmd === "whoami") {
        return "andi";
    }

    if (cmd === "clear") {
        body.innerHTML = "";
        return "";
    }

    // if (cmd === "open portfolio") {
    //     sessionStorage.setItem("visited", "true");

    //     setTimeout(() => {
    //         document.getElementById('intro').classList.add('hide');
    //         setTimeout(() => window.location.href = "main.html", 600);
    //     }, 300);

    //     return "Opening portfolio...";
    // }

    // ===== APT INSTALL (FAKE) =====
    // if (cmd.startsWith("apt install")) {
    //     const pkg = cmd.split(" ")[2] || "unknown";
        
    //     installPackage(pkg);

    //     return null; // ❗ penting
    // }

    // ===== PING =====
    if (cmd.startsWith("ping")) {
        const host = cmd.split(" ")[1] || "localhost";

        let count = 0;

        const interval = setInterval(() => {
            if (count >= 4) {
                clearInterval(interval);
                printLine(`--- ${host} ping statistics ---`);
                createPrompt(); // ✅ prompt di akhir
                return;
            }

            printLine(`64 bytes from ${host}: icmp_seq=${count} ttl=64 time=${Math.random().toFixed(2)} ms`);
            count++;
        }, 700);

        return null; // ❗ penting
    }
    if (cmd.startsWith("cd")) {
        const dir = cmd.split(" ")[1];

        if (!dir || dir === "~") {
            currentPath = "~";
        } else if (dir === "projects") {
            currentPath = "~/projects";
        } else if (dir === "..") {
            currentPath = "~";
        } else {
            return `cd: no such file or directory: ${dir}`;
        }

        return "";
    }
    if (cmd === "cat about.txt") {
        return `
Name  : Andi
Role  : Server & Network Engineer
Focus : Infrastructure, Storage, Networking
`.trim();
    }

    if (cmd.startsWith("cat")) {
        const file = cmd.split(" ")[1];
        const dir = getCurrentDir();

        if (!dir[file]) return `cat: ${file}: No such file`;

        return dir[file];
    }
    if (cmd.startsWith("less")) {
    const file = cmd.split(" ")[1];
    const dir = getCurrentDir();

    if (!dir[file]) return `less: ${file}: No such file`;

    showLess(dir[file]);
    return null;
}

if (cmd === "tree") {
    return renderTree(FS["~"], "~");
}
    return `command not found: ${cmd}`;
}

// ==========================
// 🔹 PRINT OUTPUT
// ==========================
function printLine(text) {
    const el = document.createElement('div');
    el.className = 'i-line show';

    el.innerHTML = `<pre class="i-out">${text}</pre>`;

    body.appendChild(el);
    body.scrollTop = body.scrollHeight;
}

// ==========================
// 🔹 CARET HELPER
// ==========================
function placeCaretEnd(el) {
    const range = document.createRange();
    const sel = window.getSelection();
    range.selectNodeContents(el);
    range.collapse(false);
    sel.removeAllRanges();
    sel.addRange(range);
}

let currentPath = "~";

function getPrompt() {
    return `andi@lab:${currentPath}$ `;
}

// ==========================
// 🔹 PROMPT (INTERACTIVE)
// ==========================
function createPrompt() {
    const line = document.createElement('div');
    line.className = 'i-line show';

    line.innerHTML = `
        <span class="i-prompt">${getPrompt()}</span>
        <span class="i-input" contenteditable="true"></span>
    `;

    body.appendChild(line);

    const input = line.querySelector('.i-input');
    input.focus();

    input.addEventListener('keydown', (e) => {

        // ENTER
        if (e.key === "Enter") {
            e.preventDefault();

            const value = input.innerText.trim();
            input.setAttribute("contenteditable", "false");

            if (value) {
                history.push(value);
                historyIndex = history.length;
            }

            const output = runCommand(value);

            // kalau bukan async command
            if (output !== null && output !== undefined) {
                if (output) printLine(output);
                createPrompt();
            }

            body.scrollTop = body.scrollHeight;
        }

        // HISTORY UP
        if (e.key === "ArrowUp") {
            e.preventDefault();
            if (historyIndex > 0) {
                historyIndex--;
                input.innerText = history[historyIndex];
                placeCaretEnd(input);
            }
        }

        // HISTORY DOWN
        if (e.key === "ArrowDown") {
            e.preventDefault();
            if (historyIndex < history.length - 1) {
                historyIndex++;
                input.innerText = history[historyIndex];
            } else {
                historyIndex = history.length;
                input.innerText = "";
            }
            placeCaretEnd(input);
        }

        // TAB AUTOCOMPLETE
        if (e.key === "Tab") {
            e.preventDefault();
            const val = input.innerText;

            const match = COMMANDS.find(cmd => cmd.startsWith(val));
            if (match) {
                input.innerText = match;
                placeCaretEnd(input);
            }
        }
    });

    body.scrollTop = body.scrollHeight;
}

// ==========================
// 🔹 RUN INTRO → SHELL
// ==========================
function runLines() {
    if (idx < lines.length) {
        addLine(lines[idx++], runLines);
    } else {
        setTimeout(() => {
            createPrompt();
            enterBtn.classList.add('show');
        }, 300);
    }
}

setTimeout(runLines, 400);

// ==========================
// 🔹 ENTER BUTTON
// ==========================
enterBtn.addEventListener('click', () => {
    sessionStorage.setItem("visited", "true");

    document.getElementById('intro').classList.add('hide');

    setTimeout(() => {
        window.location.href = "index.html";
    }, 600);
});


function getCurrentDir() {
    let parts = currentPath.replace("~", "").split("/").filter(Boolean);
    let dir = FS["~"];

    for (let p of parts) {
        if (dir[p]) dir = dir[p];
    }

    return dir;
}

function showLess(text) {
    const overlay = document.createElement("div");
    overlay.className = "less-overlay";

    overlay.innerHTML = `
        <div class="less-box">
            <pre>${text}</pre>
            <div class="less-footer">Press Q to exit</div>
        </div>
    `;

    document.body.appendChild(overlay);

    function exit(e) {
        if (e.key.toLowerCase() === "q") {
            overlay.remove();
            document.removeEventListener("keydown", exit);
            createPrompt();
        }
    }

    document.addEventListener("keydown", exit);
}

function renderTree(obj, prefix = "") {
    let result = "";

    for (let key in obj) {
        if (typeof obj[key] === "object") {
            result += `${prefix}/${key}\n`;
            result += renderTree(obj[key], prefix + "/" + key);
        } else {
            result += `${prefix}/${key}\n`;
        }
    }

    return result;
}

const delay = (ms) => new Promise(r => setTimeout(r, ms));

async function installPackage(pkg) {
    printLine(`Reading package lists... Done`);
    await delay(400);

    printLine(`Building dependency tree... Done`);
    await delay(400);

    printLine(`Installing ${pkg}...`);
    await delay(300);

    // progress bar
    for (let i = 0; i <= 100; i += 25) {
        printLine(`[${"#".repeat(i/5).padEnd(20, "-")}] ${i}%`);
        await delay(300);
    }

    printLine(`${pkg} installed successfully.`);
    createPrompt();
}