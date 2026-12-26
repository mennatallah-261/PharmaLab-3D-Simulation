import { StorageService } from './core/storage.js';
import { UIViews } from './ui/views.js';
import { ExperimentEngine } from './engine/experimentEngine.js';

class PharmaLabApp {
  constructor() {
    this.storage = new StorageService();
    this.currentRoute = 'dashboard';
    this.toastContainer = document.getElementById('toast-container');

    this.views = new UIViews({
      storage: this.storage,
      onNavigate: (route) => this.navigate(route),
      onStartExperiment: (expId) => this.engine.start(expId),
      onToast: (msg, type) => this.showToast(msg, type)
    });

    this.engine = new ExperimentEngine({
      onComplete: async (attemptRecord) => {
        await this.storage.saveAttempt(attemptRecord);
        this.navigate(this.currentRoute);
      },
      onToast: (msg, type) => this.showToast(msg, type)
    });
  }

  async bootstrap() {
    const isBackend = await this.storage.init();
    const storageLabel = document.getElementById('storage-label');
    storageLabel.textContent = isBackend ? 'Server DB Connected' : 'Local Storage Active';

    this.bindAuthEvents();
    this.bindNavEvents();

    if (this.storage.currentUser) {
      this.enterShell(this.storage.currentUser);
    }
  }

  showToast(message, type = 'info') {
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = message;
    this.toastContainer.appendChild(toast);
    setTimeout(() => toast.remove(), 3800);
  }

  bindAuthEvents() {
    const tabs = document.querySelectorAll('.auth-tab');
    const loginForm = document.getElementById('login-form');
    const regForm = document.getElementById('register-form');
    const errBox = document.getElementById('auth-error');

    tabs.forEach(tab => {
      tab.onclick = () => {
        tabs.forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        errBox.classList.add('hidden');
        if (tab.dataset.authTab === 'login') {
          loginForm.classList.remove('hidden');
          regForm.classList.add('hidden');
        } else {
          loginForm.classList.add('hidden');
          regForm.classList.remove('hidden');
        }
      };
    });

    loginForm.onsubmit = async (e) => {
      e.preventDefault();
      errBox.classList.add('hidden');
      try {
        const email = document.getElementById('login-email').value;
        const password = document.getElementById('login-password').value;
        const user = await this.storage.login(email, password);
        this.enterShell(user);
      } catch (err) {
        errBox.textContent = err.message;
        errBox.classList.remove('hidden');
      }
    };

    regForm.onsubmit = async (e) => {
      e.preventDefault();
      errBox.classList.add('hidden');
      try {
        const user = await this.storage.register({
          name: document.getElementById('reg-name').value,
          studentId: document.getElementById('reg-id').value,
          year: document.getElementById('reg-year').value,
          email: document.getElementById('reg-email').value,
          password: document.getElementById('reg-password').value
        });
        this.enterShell(user);
        this.showToast(`Welcome to PharmaLab, ${user.name}!`, 'success');
      } catch (err) {
        errBox.textContent = err.message;
        errBox.classList.remove('hidden');
      }
    };

    document.getElementById('logout-btn').onclick = () => {
      this.views.cleanupActiveScene();
      this.storage.logout();
      document.getElementById('app-shell').classList.add('hidden');
      document.getElementById('auth-screen').classList.remove('hidden');
    };
  }

  bindNavEvents() {
    document.querySelectorAll('.nav-item').forEach(btn => {
      btn.onclick = () => {
        this.navigate(btn.dataset.route);
        document.getElementById('sidebar').classList.remove('open');
      };
    });

    document.getElementById('sidebar-toggle-btn').onclick = () => {
      document.getElementById('sidebar').classList.add('open');
    };
    document.getElementById('sidebar-close-btn').onclick = () => {
      document.getElementById('sidebar').classList.remove('open');
    };
  }

  enterShell(user) {
    document.getElementById('auth-screen').classList.add('hidden');
    document.getElementById('app-shell').classList.remove('hidden');
    document.getElementById('topbar-username').textContent = user.name;
    document.getElementById('topbar-userid').textContent = `ID: ${user.id}`;
    document.getElementById('topbar-avatar').textContent = user.name.charAt(0).toUpperCase();
    this.navigate('dashboard');
  }

  navigate(route) {
    this.currentRoute = route;
    this.views.cleanupActiveScene();

    document.querySelectorAll('.nav-item').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.route === route);
    });

    const container = document.getElementById('view-container');
    container.classList.remove('lab-fullscreen');

    const titles = {
      dashboard: 'Dashboard',
      lab: '3D Virtual Pharmaceutical Laboratory',
      experiments: 'Practical Experiments',
      learning: 'Learning Center',
      reports: 'My Reports & Assessment',
      profile: 'Student Profile',
      settings: 'Platform Settings'
    };
    document.getElementById('page-title').textContent = titles[route] || 'PharmaLab';

    if (route === 'dashboard') this.views.renderDashboard(container);
    else if (route === 'lab') this.views.renderVirtualLab(container);
    else if (route === 'experiments') this.views.renderExperiments(container);
    else if (route === 'learning') this.views.renderLearningCenter(container);
    else if (route === 'reports') this.views.renderReports(container);
    else if (route === 'profile') this.views.renderProfile(container);
    else if (route === 'settings') this.views.renderSettings(container);
  }
}

window.addEventListener('DOMContentLoaded', () => {
  const app = new PharmaLabApp();
  app.bootstrap();
});
