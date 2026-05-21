import {Component, OnInit} from '@angular/core';
import {forkJoin} from 'rxjs';
import {AdminService} from '../../_services/admin.service';
import {TokenStorageService} from '../../_services/token-storage.service';
import {AdminStatsResponse} from '@shared/api/AdminController-types';
import {IUser} from '@shared/db-models/IUser';
import {UserRoleName} from '@shared/data/user-roles';

interface StatCard {
  label: string;
  value: number;
  icon: string;
  accent: string;
  hint: string;
  link?: string;
}

interface RoleSegment {
  role: UserRoleName;
  label: string;
  count: number;
  percent: number;
  color: string;
}

@Component({
  selector: 'app-admin-dashboard',
  templateUrl: './admin-dashboard.component.html',
})
export class AdminDashboardComponent implements OnInit {
  stats: AdminStatsResponse | null = null;
  recentUsers: IUser[] = [];
  isLoading = true;
  error = '';

  quickActions = [
    {
      title: 'Create shop user',
      description: 'Onboard a new store owner',
      link: '/admin/users',
      icon: 'store',
    },
    {
      title: 'Manage users',
      description: 'View, create, or remove accounts',
      link: '/admin/users',
      icon: 'users',
    },
    {
      title: 'Your settings',
      description: 'Profile and password',
      link: '/admin/settings',
      icon: 'settings',
    },
  ];

  constructor(
    private adminService: AdminService,
    private tokenStorage: TokenStorageService,
  ) {
  }

  ngOnInit(): void {
    this.loadDashboard();
  }

  get adminName(): string {
    const user = this.tokenStorage.getUser();
    return user?.name || 'Admin';
  }

  get greeting(): string {
    const hour = new Date().getHours();
    if (hour < 12) {
      return 'Good morning';
    }
    if (hour < 18) {
      return 'Good afternoon';
    }
    return 'Good evening';
  }

  get statCards(): StatCard[] {
    if (!this.stats) {
      return [];
    }

    return [
      {
        label: 'Total users',
        value: this.stats.totalUsers,
        icon: 'users',
        accent: 'from-violet-500 to-brand-600',
        hint: 'All accounts on the platform',
      },
      {
        label: 'Products',
        value: this.stats.totalProducts,
        icon: 'box',
        accent: 'from-emerald-500 to-teal-600',
        hint: 'Live catalog items',
      },
      {
        label: 'Shop owners',
        value: this.stats.shopUsers,
        icon: 'store',
        accent: 'from-amber-500 to-orange-600',
        hint: 'Active storefronts',
        link: '/admin/users',
      },
      {
        label: 'Customers',
        value: this.stats.customerUsers,
        icon: 'heart',
        accent: 'from-sky-500 to-blue-600',
        hint: 'Registered shoppers',
      },
    ];
  }

  get roleSegments(): RoleSegment[] {
    if (!this.stats || this.stats.totalUsers === 0) {
      return [];
    }

    const total = this.stats.totalUsers;
    const adminCount = Math.max(0, total - this.stats.shopUsers - this.stats.customerUsers);

    const segments: RoleSegment[] = [
      {
        role: 'customer',
        label: 'Customers',
        count: this.stats.customerUsers,
        percent: Math.round((this.stats.customerUsers / total) * 100),
        color: 'bg-sky-500',
      },
      {
        role: 'shop',
        label: 'Shop owners',
        count: this.stats.shopUsers,
        percent: Math.round((this.stats.shopUsers / total) * 100),
        color: 'bg-amber-500',
      },
      {
        role: 'admin',
        label: 'Admins',
        count: adminCount,
        percent: Math.round((adminCount / total) * 100),
        color: 'bg-brand-600',
      },
    ];

    return segments.filter(segment => segment.count > 0);
  }

  get catalogFillPercent(): number {
    if (!this.stats) {
      return 0;
    }
    return Math.min(100, this.stats.totalProducts * 10);
  }

  loadDashboard(): void {
    this.isLoading = true;
    this.error = '';

    forkJoin({
      stats: this.adminService.getStats(),
      users: this.adminService.getUsers(),
    }).subscribe({
      next: ({stats, users}) => {
        this.stats = stats;
        this.recentUsers = [...users]
          .sort((a, b) => (b.id ?? 0) - (a.id ?? 0))
          .slice(0, 5);
        this.isLoading = false;
      },
      error: err => {
        this.error = err?.error?.message || 'Failed to load dashboard.';
        this.isLoading = false;
      },
    });
  }

  getUserDisplayName(user: IUser): string {
    return `${user.name} ${user.surname}`.trim();
  }

  getPrimaryRole(user: IUser): string {
    const role = (user.roles || [])[0];
    if (typeof role === 'string') {
      return role;
    }
    return role?.name || 'user';
  }

  getRoleBadgeClass(role: string): string {
    if (role === 'admin') {
      return 'bg-brand-100 text-brand-700';
    }
    if (role === 'shop') {
      return 'bg-amber-100 text-amber-800';
    }
    return 'bg-sky-100 text-sky-700';
  }
}
