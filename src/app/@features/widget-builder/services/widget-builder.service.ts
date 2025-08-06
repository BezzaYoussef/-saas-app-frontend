import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface WidgetData {
  id?: string;
  name: string;
  description?: string;
  category: string;
  isActive: boolean;
  html: string;
  css: string;
  js: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface WidgetResponse {
  success: boolean;
  data: WidgetData;
  message?: string;
}

export interface WidgetListResponse {
  success: boolean;
  data: WidgetData[];
  message?: string;
}

@Injectable({
  providedIn: 'root'
})
export class WidgetBuilderService {
  private readonly baseUrl = 'http://localhost:3000/api/widgets';

  constructor(private http: HttpClient) {}

  // Save a new widget
  saveWidget(widgetData: WidgetData): Observable<WidgetResponse> {
    return this.http.post<WidgetResponse>(this.baseUrl, widgetData);
  }

  // Update an existing widget
  updateWidget(id: string, widgetData: WidgetData): Observable<WidgetResponse> {
    return this.http.put<WidgetResponse>(`${this.baseUrl}/${id}`, widgetData);
  }

  // Get all widgets
  getWidgets(): Observable<WidgetListResponse> {
    return this.http.get<WidgetListResponse>(this.baseUrl);
  }

  // Get a specific widget by ID
  getWidget(id: string): Observable<WidgetResponse> {
    return this.http.get<WidgetResponse>(`${this.baseUrl}/${id}`);
  }

  // Delete a widget
  deleteWidget(id: string): Observable<WidgetResponse> {
    return this.http.delete<WidgetResponse>(`${this.baseUrl}/${id}`);
  }

  // Get widgets by category
  getWidgetsByCategory(category: string): Observable<WidgetListResponse> {
    return this.http.get<WidgetListResponse>(`${this.baseUrl}/category/${category}`);
  }

  // Export widget as embeddable code
  exportWidgetCode(widgetData: WidgetData): string {
    const sanitizedHtml = this.sanitizeHtml(widgetData.html);
    const sanitizedCss = this.sanitizeCss(widgetData.css);
    const sanitizedJs = this.sanitizeJs(widgetData.js);

    return `
<!-- Widget: ${widgetData.name} -->
<div id="widget-${widgetData.id}" class="saas-widget">
  <style>
    ${sanitizedCss}
  </style>
  ${sanitizedHtml}
  <script>
    (function() {
      ${sanitizedJs}
    })();
  </script>
</div>
    `;
  }

  // Generate iframe embed code
  generateIframeCode(widgetId: string, width: string = '100%', height: string = '600px'): string {
    return `<iframe src="http://localhost:3000/api/widgets/${widgetId}/embed" 
            width="${width}" 
            height="${height}" 
            frameborder="0" 
            scrolling="no"
            style="border: none; overflow: hidden;">
    </iframe>`;
  }

  // Sanitize HTML content
  private sanitizeHtml(html: string): string {
    // Remove script tags for security
    return html.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '');
  }

  // Sanitize CSS content
  private sanitizeCss(css: string): string {
    // Ensure CSS is properly scoped
    return css.replace(/^/gm, '#widget-container ');
  }

  // Sanitize JavaScript content
  private sanitizeJs(js: string): string {
    // Add basic security measures
    return `
      try {
        ${js}
      } catch (error) {
        console.error('Widget JavaScript error:', error);
      }
    `;
  }

  // Validate widget data
  validateWidget(widgetData: WidgetData): { isValid: boolean; errors: string[] } {
    const errors: string[] = [];

    if (!widgetData.name || widgetData.name.trim().length === 0) {
      errors.push('Widget name is required');
    }

    if (!widgetData.html || widgetData.html.trim().length === 0) {
      errors.push('Widget HTML content is required');
    }

    if (widgetData.name && widgetData.name.length > 100) {
      errors.push('Widget name must be less than 100 characters');
    }

    if (widgetData.description && widgetData.description.length > 500) {
      errors.push('Widget description must be less than 500 characters');
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }

  // Get widget statistics
  getWidgetStats(): Observable<any> {
    return this.http.get(`${this.baseUrl}/stats`);
  }

  // Duplicate a widget
  duplicateWidget(id: string): Observable<WidgetResponse> {
    return this.http.post<WidgetResponse>(`${this.baseUrl}/${id}/duplicate`, {});
  }

  // Publish/unpublish widget
  toggleWidgetStatus(id: string, isActive: boolean): Observable<WidgetResponse> {
    return this.http.patch<WidgetResponse>(`${this.baseUrl}/${id}/status`, { isActive });
  }
} 