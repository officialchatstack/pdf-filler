import { Component, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule],
  template: `
    <header class="header">
      <div class="header-container min-h-20 h-20">
        <!-- Logo Section -->
        <div class="logo-section">
          <a href="/" class="logo">
            <div class="logo-icon mt-10">
            <div class="h-10 w-10 bg-[#87E64A] rounded-full"></div>
            </div>
            <span class="logo-text hidden sm:flex -ml-10">Porium Group</span>
          </a>
        </div>

        <!-- User Section -->
        <div class="user-section">
          <!-- Language Selector -->
          <div class="language-selector">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="12" cy="12" r="10"/>
              <line x1="2" y1="12" x2="22" y2="12"/>
              <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>
            </svg>
            <span>English</span>
          </div>
          
          <!-- User Menu -->
          <div class="user-menu">
            <!-- User Avatar -->
            <div class="user-avatar" (click)="toggleUserMenu(); $event.stopPropagation()">
              <div class="avatar-initials">
                GU
              </div>
            </div>

            <!-- User Dropdown Menu -->
            <div class="user-dropdown" [class.open]="isUserMenuOpen" (click)="$event.stopPropagation()">
              <div class="user-info">
                <div class="user-dropdown-avatar">
                  GU
                </div>
                <div class="user-name logo-text">Guest User</div>
                <div class="user-email email-pill">
                  <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <circle cx="12" cy="12" r="10"/>
                    <line x1="2" y1="12" x2="22" y2="12"/>
                    <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>
                  </svg>
                  <span>Huge Telecoms</span>
                </div>
              </div>

              <!-- Dropdown Actions -->
              <div>
                <button (click)="restart(); closeUserMenu()" class="dropdown-item">
                  Restart
                </button>
                <button (click)="about(); closeUserMenu()" class="dropdown-item">
                  About
                </button>
              </div>

              <div class="mb-5"></div>
            </div>
          </div>
        </div>
      </div>
    </header>
  `,
  styles: [`
    /* Header Styles */
    .header {
      position: sticky;
      top: 0;
      z-index: 99999;
      background: rgba(255, 255, 255, 0.95);
      backdrop-filter: blur(10px);
      border-bottom: 1px solid rgba(229, 231, 235, 0.8);
      transition: all 0.3s ease;
      overflow: visible;
    }

    .header-container {
      width: 100%;
      margin: 0;
      padding: 0 20px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      height: 2.5rem;
      overflow: visible;
    }

    /* Logo Section */
    .logo-section {
      display: flex;
      align-items: center;
    }

    .logo {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      text-decoration: none;
      color: #1f2937;
      font-weight: 700;
      font-size: 1.25rem;
      transition: color 0.2s ease;
    }

    .logo:hover {
      color: #8b5cf6;
    }

    .logo-icon {
      width: 5rem;
      height: 5rem;
      color: #8b5cf6;
    }

    .logo-icon svg {
      width: 100%;
      height: 100%;
    }

    .logo-text {
      font-family: 'Roobert', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica Neue, Arial, sans-serif;
      font-weight: 600;
      letter-spacing: -0.02em;
    }


    /* User Section */
    .user-section {
      display: flex;
      align-items: center;
      gap: 1rem;
      overflow: visible;
    }

    /* Language Selector */
    .language-selector {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      padding: 0.5rem 0.75rem;
      border-radius: 999px;
      background-color: #e5e5e5;
      color: #000000;
      font-size: 0.875rem;
      font-weight: 500;
      cursor: pointer;
      transition: all 0.2s ease;
    }

    .language-selector:hover {
      background-color: #d4d4d4;
      color: #7c7c7c;
    }

    /* User Menu */
    .user-menu {
      position: relative;
      z-index: 100000;
    }

    .user-avatar {
      width: 40px;
      height: 40px;
      border-radius: 50%;
      cursor: pointer;
      transition: all 0.2s ease;
      border: 2px solid #d1d5db;
      display: flex;
      align-items: center;
      justify-content: center;
      overflow: hidden;
    }

    .user-avatar:hover {
      border-color: #8b5cf6;
      transform: scale(1.05);
    }

    .avatar-initials {
      width: 100%;
      height: 100%;
      display: flex;
      align-items: center;
      justify-content: center;
      background: linear-gradient(135deg, #001f3f 0%, #1a1a1a 100%);
      color: white;
      font-weight: 600;
      font-size: 0.875rem;
      text-transform: uppercase;
    }

    /* User Dropdown */
    .user-dropdown {
      position: absolute;
      top: calc(100% + 0.75rem);
      right: 0;
      background: white;
      border-radius: 1rem;
      box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04);
      border: 1px solid #e5e7eb;
      min-width: 19rem;
      opacity: 0;
      visibility: hidden;
      transform: translateY(-10px) scale(0.95);
      transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
      transform-origin: top right;
      pointer-events: none;
      z-index: 100001;
    }

    .user-dropdown.open {
      opacity: 1;
      visibility: visible;
      transform: translateY(0) scale(1);
      pointer-events: auto;
    }

    .user-info {
      padding: 1.25rem 1rem;
      display: flex;
      flex-direction: column;
      align-items: center;
      text-align: center;
    }

    .user-name {
      font-weight: 600;
      color: #1f2937;
      font-size: 0.9375rem;
      margin-bottom: 0.75rem;
      margin-top: 0;
    }

    .user-email {
      color: #6b7280;
      font-size: 0.8125rem;
    }

    .email-pill {
      display: inline-flex;
      align-items: center;
      gap: 0.375rem;
      background: linear-gradient(135deg, #A374FF 0%, #000 100%);
      color: white;
      padding: 0.375rem 0.75rem;
      border-radius: 999px;
      font-size: 0.75rem;
      font-weight: 500;
      margin-top: 0.25rem;
    }

    .email-pill svg {
      flex-shrink: 0;
    }

    .user-dropdown-avatar {
      width: 64px;
      height: 64px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      overflow: hidden;
      border: 2px solid #e5e7eb;
      background: linear-gradient(135deg, #001f3f 0%, #1a1a1a 100%);
      color: white;
      font-weight: 600;
      font-size: 1.25rem;
      text-transform: uppercase;
    }

    .dropdown-divider {
      height: 1px;
      background: #f3f4f6;
      margin: 0.5rem 0;
    }

    .dropdown-item {
      display: flex;
      align-items: center;
      padding: 0.5rem 1.75rem;
      margin-left: 3.5rem;
      color: #000;
      text-decoration: none;
      font-size: 0.8rem;
      transition: all 0.2s ease;
      border: none;
      background: none;
      width: 60%;
      border-radius: 0.5rem;
      text-align: left;
      cursor: pointer;
      font-weight: 500;
    }

    .dropdown-item:hover {
      background-color: #f9fafb;
    }

    .mb-5 {
      margin-bottom: 1.25rem;
    }

    .mt-5 {
      margin-top: 1.25rem;
    }

    @media (max-width: 480px) {
      .header-container {
        padding: 0 1rem; /* Keep minimal padding on mobile */
      }

      .logo-text {
        font-size: 1.125rem;
      }

      .user-dropdown {
        right: -1rem;
        min-width: 14rem;
      }
    }
  `]
})
export class HeaderComponent {
  isUserMenuOpen = false;

  toggleUserMenu() {
    this.isUserMenuOpen = !this.isUserMenuOpen;
  }

  closeUserMenu() {
    this.isUserMenuOpen = false;
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent) {
    const target = event.target as HTMLElement;
    const userMenu = target.closest('.user-menu');
    
    // Close dropdown if clicking outside
    if (!userMenu && this.isUserMenuOpen) {
      this.isUserMenuOpen = false;
    }
  }

  restart() {
    // Reload the page to restart the form
    window.location.reload();
  }

  about() {
    // Show about dialog or navigate to about page
    alert('PDF Form Filler\nVersion 1.0.0\n\nDeveloped by Porium Group\n© 2024 All rights reserved.');
  }
}

