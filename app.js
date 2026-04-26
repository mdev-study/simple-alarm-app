class AlarmApp {
    constructor() {
        this.alarms = JSON.parse(localStorage.getItem('alarms')) || [];
        this.checkInterval = null;
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.render();
        this.startAlarmCheck();
    }

    setupEventListeners() {
        document.getElementById('addBtn').addEventListener('click', () => this.addAlarm());
        document.getElementById('alarmTime').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.addAlarm();
        });
    }

    addAlarm() {
        const input = document.getElementById('alarmTime');
        const time = input.value;

        if (!time) {
            alert('時刻を設定してください');
            return;
        }

        const alarm = {
            id: Date.now(),
            time: time,
            enabled: true
        };

        this.alarms.push(alarm);
        this.alarms.sort((a, b) => a.time.localeCompare(b.time));
        this.save();
        this.render();
        input.value = '';
    }

    deleteAlarm(id) {
        this.alarms = this.alarms.filter(alarm => alarm.id !== id);
        this.save();
        this.render();
    }

    toggleAlarm(id) {
        const alarm = this.alarms.find(a => a.id === id);
        if (alarm) {
            alarm.enabled = !alarm.enabled;
            this.save();
            this.render();
        }
    }

    save() {
        localStorage.setItem('alarms', JSON.stringify(this.alarms));
    }

    render() {
        const list = document.getElementById('alarmsList');

        if (this.alarms.length === 0) {
            list.innerHTML = '<div class="empty-state">アラームを追加してください</div>';
            return;
        }

        list.innerHTML = this.alarms.map(alarm => `
            <div class="alarm-item ${alarm.enabled ? 'active' : ''}">
                <span class="alarm-time">${alarm.time}</span>
                <div class="alarm-controls">
                    <button class="btn-toggle ${alarm.enabled ? 'enabled' : ''}" onclick="app.toggleAlarm(${alarm.id})">
                        ${alarm.enabled ? 'ON' : 'OFF'}
                    </button>
                    <button class="btn-delete" onclick="app.deleteAlarm(${alarm.id})">削除</button>
                </div>
            </div>
        `).join('');
    }

    startAlarmCheck() {
        this.checkInterval = setInterval(() => this.checkAlarms(), 1000);
    }

    checkAlarms() {
        const now = new Date();
        const currentTime = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

        this.alarms.forEach(alarm => {
            if (alarm.enabled && alarm.time === currentTime) {
                this.triggerAlarm(alarm);
                alarm.enabled = false;
                this.save();
                this.render();
            }
        });
    }

    triggerAlarm(alarm) {
        const audio = document.getElementById('alarmSound');
        this.playTone();
        alert(`⏰ アラーム: ${alarm.time}`);
    }

    playTone() {
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();

        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);

        oscillator.frequency.value = 800;
        oscillator.type = 'sine';

        gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);

        oscillator.start(audioContext.currentTime);
        oscillator.stop(audioContext.currentTime + 0.5);
    }
}

const app = new AlarmApp();
