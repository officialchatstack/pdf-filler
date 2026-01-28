import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

const API_URL = 'http://localhost:3000/api';

export interface PdfField {
  name: string;
  type: string;
}

export interface PdfFieldsResponse {
  success: boolean;
  fields: {
    textFields: string[];
    checkboxes: string[];
    dropdowns: string[];
    radioGroups: string[];
    allFields: PdfField[];
    message?: string;
  };
}

export interface SubmitFormRequest {
  formData: Record<string, any>;
  recipientEmail: string;
}

export interface SubmitFormResponse {
  success: boolean;
  message?: string;
  error?: string;
  emailResult?: {
    messageId: string;
    submittedAt: string;
  };
}

@Injectable({
  providedIn: 'root'
})
export class PdfService {
  constructor(private http: HttpClient) {}

  /**
   * Get all form fields from the PDF template
   */
  getFormFields(): Observable<PdfFieldsResponse> {
    return this.http.get<PdfFieldsResponse>(`${API_URL}/fields`);
  }

  /**
   * Submit form data to fill PDF and send via email or download
   */
  submitForm(formData: Record<string, any>, recipientEmail: string = '', downloadOnly: boolean = false): Observable<SubmitFormResponse> {
    if (downloadOnly) {
      // For download, we need to handle blob response
      return this.http.post(`${API_URL}/submit-form`, {
        formData,
        downloadOnly: true
      }, {
        responseType: 'blob'
      }).pipe(
        // Convert blob response to our standard response format
        map((blob: Blob) => {
          // Create download link
          const url = window.URL.createObjectURL(blob);
          const link = document.createElement('a');
          link.href = url;
          link.download = 'filled-form.pdf';
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
          window.URL.revokeObjectURL(url);
          
          return {
            success: true,
            message: 'PDF downloaded successfully'
          } as SubmitFormResponse;
        })
      );
    } else {
      return this.http.post<SubmitFormResponse>(`${API_URL}/submit-form`, {
        formData,
        recipientEmail
      });
    }
  }

}

