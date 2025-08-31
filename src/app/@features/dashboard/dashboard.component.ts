import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { WidgetBuilderService, WidgetData } from '../widget-builder/services/widget-builder.service';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss']
})
export class DashboardComponent implements OnInit {
  widgets: WidgetData[] = [];
  loading = true;
  error = '';
  selectedCategory = 'all';
  searchTerm = '';
  sortBy = 'createdAt';
  sortOrder: 'asc' | 'desc' = 'desc';

  categories = [
    { value: 'all', label: 'All Widgets' },
    { value: 'general', label: 'General' },
    { value: 'pricing', label: 'Pricing' },
    { value: 'contact', label: 'Contact' },
    { value: 'newsletter', label: 'Newsletter' }
  ];

  sortOptions = [
    { value: 'createdAt', label: 'Date Created' },
    { value: 'updatedAt', label: 'Last Modified' },
    { value: 'name', label: 'Name' },
    { value: 'category', label: 'Category' }
  ];

  constructor(
    private widgetService: WidgetBuilderService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadWidgets();
  }

  loadWidgets(): void {
    this.loading = true;
    this.error = '';

    this.widgetService.getWidgets().subscribe({
      next: (response) => {
        this.widgets = response.data || [];
        this.loading = false;
      },
      error: (error) => {
        console.error('Error loading widgets:', error);
        this.error = 'Failed to load widgets. Please try again.';
        this.loading = false;
      }
    });
  }

  get filteredWidgets(): WidgetData[] {
    let filtered = this.widgets;

    // Filter by category
    if (this.selectedCategory !== 'all') {
      filtered = filtered.filter(widget => widget.category === this.selectedCategory);
    }

    // Filter by search term
    if (this.searchTerm) {
      const term = this.searchTerm.toLowerCase();
      filtered = filtered.filter(widget => 
        widget.name.toLowerCase().includes(term) ||
        (widget.description && widget.description.toLowerCase().includes(term))
      );
    }

    // Sort widgets
    filtered.sort((a, b) => {
      let aValue: any = a[this.sortBy as keyof WidgetData];
      let bValue: any = b[this.sortBy as keyof WidgetData];

      if (this.sortBy === 'createdAt' || this.sortBy === 'updatedAt') {
        aValue = new Date(aValue || 0).getTime();
        bValue = new Date(bValue || 0).getTime();
      } else {
        aValue = String(aValue || '').toLowerCase();
        bValue = String(bValue || '').toLowerCase();
      }

      if (this.sortOrder === 'asc') {
        return aValue > bValue ? 1 : -1;
      } else {
        return aValue < bValue ? 1 : -1;
      }
    });

    return filtered;
  }

  createNewWidget(): void {
    this.router.navigate(['/widget-builder']);
  }

  editWidget(widget: WidgetData): void {
    if (widget.id) {
      this.router.navigate(['/widget-builder'], { 
        queryParams: { edit: widget.id } 
      });
    }
  }

  duplicateWidget(widget: WidgetData): void {
    if (widget.id) {
      this.widgetService.duplicateWidget(widget.id).subscribe({
        next: (response) => {
          console.log('Widget duplicated successfully:', response);
          this.loadWidgets(); // Reload the list
        },
        error: (error) => {
          console.error('Error duplicating widget:', error);
          alert('Failed to duplicate widget. Please try again.');
        }
      });
    }
  }

  toggleWidgetStatus(widget: WidgetData): void {
    if (widget.id) {
      this.widgetService.toggleWidgetStatus(widget.id, !widget.isActive).subscribe({
        next: (response) => {
          console.log('Widget status updated:', response);
          // Update the widget in the local array
          const index = this.widgets.findIndex(w => w.id === widget.id);
          if (index !== -1) {
            this.widgets[index].isActive = !widget.isActive;
          }
        },
        error: (error) => {
          console.error('Error updating widget status:', error);
          alert('Failed to update widget status. Please try again.');
        }
      });
    }
  }

  deleteWidget(widget: WidgetData): void {
    if (widget.id && confirm(`Are you sure you want to delete "${widget.name}"? This action cannot be undone.`)) {
      this.widgetService.deleteWidget(widget.id).subscribe({
        next: (response) => {
          console.log('Widget deleted successfully:', response);
          this.loadWidgets(); // Reload the list
        },
        error: (error) => {
          console.error('Error deleting widget:', error);
          alert('Failed to delete widget. Please try again.');
        }
      });
    }
  }

  exportWidget(widget: WidgetData): void {
    const embedCode = this.widgetService.exportWidgetCode(widget);
    const blob = new Blob([embedCode], { type: 'text/html' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${widget.name.replace(/[^a-z0-9]/gi, '_').toLowerCase()}_widget.html`;
    a.click();
    window.URL.revokeObjectURL(url);
  }

  getWidgetStats(): { total: number; active: number; inactive: number; byCategory: { [key: string]: number } } {
    const stats = {
      total: this.widgets.length,
      active: this.widgets.filter(w => w.isActive).length,
      inactive: this.widgets.filter(w => !w.isActive).length,
      byCategory: {} as { [key: string]: number }
    };

    this.widgets.forEach(widget => {
      stats.byCategory[widget.category] = (stats.byCategory[widget.category] || 0) + 1;
    });

    return stats;
  }

  formatDate(date: Date | string): string {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  getCategoryLabel(category: string): string {
    const cat = this.categories.find(c => c.value === category);
    return cat ? cat.label : category;
  }

  getCategoryCount(): number {
    return Object.keys(this.getWidgetStats().byCategory).length;
  }
}
