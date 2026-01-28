import { Component, OnInit, AfterViewInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { PdfService, PdfField } from '../../services/pdf.service';

interface Step {
  id: string;
  title: string;
  description: string;
  fields: string[];
}

@Component({
  selector: 'app-pdf-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './pdf-form.component.html',
  styleUrl: './pdf-form.component.css'
})
export class PdfFormComponent implements OnInit, AfterViewInit {
  form!: FormGroup;
  pdfFields = signal<PdfField[]>([]);
  textFields = signal<string[]>([]);
  checkboxes = signal<string[]>([]);
  dropdowns = signal<string[]>([]);
  loading = signal<boolean>(false);
  loadingFields = signal<boolean>(true);
  error = signal<string | null>(null);
  success = signal<string | null>(null);
  downloadOnly = signal<boolean>(false);
  currentStep = signal<number>(0);
  applicationType = signal<'new' | 'additional' | 'renewal' | 'migration' | null>(null);
  
  allSteps: Step[] = [
    {
      id: 'section-a',
      title: 'Huge Telecoms Application',
      description: 'Choose type of application you are applying for.',
      fields: []
    },
    {
      id: 'section-b',
      title: 'Section B',
      description: 'Subscriber information (additional Services)',
      fields: []
    },
    {
      id: 'section-c',
      title: 'Section C',
      description: 'Subscriber information (new Services)',
      fields: []
    },
    {
      id: 'section-d',
      title: 'Section D',
      description: 'Schedule of Services',
      fields: []
    },
    {
      id: 'section-e',
      title: 'Section E',
      description: 'Additional comments',
      fields: []
    },
    {
      id: 'section-f',
      title: 'Section F',
      description: 'Site information',
      fields: []
    },
    {
      id: 'section-g',
      title: 'Section G',
      description: 'Debit Order Authority',
      fields: []
    },
    {
      id: 'section-h',
      title: 'Section H',
      description: 'Signatures',
      fields: []
    },
    {
      id: 'delivery',
      title: 'Delivery Options',
      description: 'Email & Download',
      fields: ['downloadOnly', 'recipientEmail']
    }
  ];
  
  // Computed steps based on application type
  steps = signal<Step[]>([]);
  
  // Track which steps are enabled in current journey
  enabledStepIds = signal<Set<string>>(new Set());
  
  // Signature canvas tracking
  private signatureCanvases: Map<string, { canvas: HTMLCanvasElement, ctx: CanvasRenderingContext2D, isDrawing: boolean }> = new Map();

  constructor(
    private fb: FormBuilder,
    private pdfService: PdfService
  ) {}

  ngOnInit() {
    this.loadPdfFields();
    this.initializeForm();
    // Initialize with Section A only
    this.updateVisibleSteps();
  }

  ngAfterViewInit() {
    // Initialize signature canvases after view is rendered
    setTimeout(() => {
      this.initializeSignatureCanvases();
    }, 500);
  }
  
  updateVisibleSteps() {
    const type = this.applicationType();
    const enabledIds = new Set<string>();
    
    // Always enable Section A
    enabledIds.add('section-a');
    
    if (!type) {
      // Only Section A enabled if no type selected
      this.enabledStepIds.set(enabledIds);
      // Show all steps except delivery, but only Section A is enabled
      const stepsWithoutDelivery = this.allSteps.filter(step => step.id !== 'delivery');
      this.steps.set(stepsWithoutDelivery);
      return;
    }
    
    // Mark enabled sections based on application type
    if (type === 'new') {
      // New: C, D, E, F, G, H
      enabledIds.add('section-c');
      enabledIds.add('section-d');
      enabledIds.add('section-e');
      enabledIds.add('section-f');
      enabledIds.add('section-g');
      enabledIds.add('section-h');
    } else if (type === 'additional' || type === 'renewal' || type === 'migration') {
      // Additional/Renewal/Migration: B, D, E, G, H
      enabledIds.add('section-b');
      enabledIds.add('section-d');
      enabledIds.add('section-e');
      enabledIds.add('section-g');
      enabledIds.add('section-h');
    }
    
    // Don't add delivery section anymore - removed
    
    this.enabledStepIds.set(enabledIds);
    
    // Show all steps except delivery (but mark some as disabled)
    const stepsWithoutDelivery = this.allSteps.filter(step => step.id !== 'delivery');
    this.steps.set(stepsWithoutDelivery);
    
    // Reset to step 0 if current step is out of bounds or disabled
    const currentStepId = this.steps()[this.currentStep()]?.id;
    if (!currentStepId || !enabledIds.has(currentStepId)) {
      this.currentStep.set(0);
    }
  }
  
  isStepEnabled(stepId: string): boolean {
    return this.enabledStepIds().has(stepId);
  }
  
  getNextEnabledStep(): number {
    const steps = this.steps();
    const enabledIds = this.enabledStepIds();
    let nextIndex = this.currentStep() + 1;
    
    while (nextIndex < steps.length) {
      if (enabledIds.has(steps[nextIndex].id)) {
        return nextIndex;
      }
      nextIndex++;
    }
    return this.currentStep(); // Return current if no next enabled step
  }
  
  getPreviousEnabledStep(): number {
    const steps = this.steps();
    const enabledIds = this.enabledStepIds();
    let prevIndex = this.currentStep() - 1;
    
    while (prevIndex >= 0) {
      if (enabledIds.has(steps[prevIndex].id)) {
        return prevIndex;
      }
      prevIndex--;
    }
    return this.currentStep(); // Return current if no previous enabled step
  }
  
  onApplicationTypeChange(type: 'new' | 'additional' | 'renewal' | 'migration') {
    this.applicationType.set(type);
    this.form.patchValue({ applicationType: type });
    this.updateVisibleSteps();
    
    // Move to first enabled step after Section A
    if (this.currentStep() === 0) {
      const nextEnabledIndex = this.getNextEnabledStep();
      if (nextEnabledIndex > 0) {
        this.currentStep.set(nextEnabledIndex);
        window.scrollTo({ top: 0, behavior: 'smooth' });
        
        // Scroll active item into view in the stepper nav
        setTimeout(() => {
          const activeItem = document.querySelector('.stepper-item.active');
          if (activeItem) {
            activeItem.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
          }
          // Reinitialize signature canvases if needed
          this.initializeSignatureCanvases();
        }, 100);
      }
    }
  }
  
  organizeFieldsIntoSteps() {
    // Get all field names from the form
    const allFields = [...this.textFields(), ...this.checkboxes(), ...this.dropdowns()];
    
    // Clear existing fields in steps (except Section A and Delivery)
    this.allSteps.forEach(step => {
      if (step.id !== 'section-a' && step.id !== 'delivery') {
        step.fields = [];
      }
    });
    
    // Organize fields by checking both field name and label
    allFields.forEach(fieldName => {
      const lowerFieldName = fieldName.toLowerCase();
      const fieldLabel = this.getFieldLabel(fieldName).toLowerCase();
      const searchText = lowerFieldName + ' ' + fieldLabel;
      
      // Check which section this field belongs to (check both name and label)
      let assigned = false;
      
      // Section B patterns (index 1 in allSteps)
      if (searchText.includes('section b') || 
          lowerFieldName.match(/^b[_\s\.]/) || 
          lowerFieldName.match(/^sectionb/i) ||
          fieldLabel.includes('section b')) {
        this.allSteps[1].fields.push(fieldName);
        assigned = true;
      }
      // Section C patterns (index 2 in allSteps)
      else if (searchText.includes('section c') || 
               lowerFieldName.match(/^c[_\s\.]/) || 
               lowerFieldName.match(/^sectionc/i) ||
               fieldLabel.includes('section c')) {
        this.allSteps[2].fields.push(fieldName);
        assigned = true;
      }
      // Section D patterns (index 3 in allSteps)
      else if (searchText.includes('section d') || 
               lowerFieldName.match(/^d[_\s\.]/) || 
               lowerFieldName.match(/^sectiond/i) ||
               fieldLabel.includes('section d')) {
        this.allSteps[3].fields.push(fieldName);
        assigned = true;
      }
      // Section E - ONLY "Additional Comment S" field (check RAW field name)
      if (lowerFieldName.includes('additionalcomment')) {
        this.allSteps[4].fields.push(fieldName);
        assigned = true;
      }
      // Section F - Site A fields (check RAW field name FIRST)
      else if (lowerFieldName.includes('sitea') || lowerFieldName.includes('site')) {
        this.allSteps[5].fields.push(fieldName);
        assigned = true;
      }
      // Standard Section E patterns
      else if (searchText.includes('section e') || 
               lowerFieldName.match(/^e[_\s\.]/) || 
               lowerFieldName.match(/^sectione/i)) {
        this.allSteps[4].fields.push(fieldName);
        assigned = true;
      }
      // Standard Section F patterns
      else if (searchText.includes('section f') || 
               lowerFieldName.match(/^f[_\s\.]/) || 
               lowerFieldName.match(/^sectionf/i)) {
        this.allSteps[5].fields.push(fieldName);
        assigned = true;
      }
      // Section G patterns (index 6 in allSteps) - EXCLUDE signature fields
      else if ((searchText.includes('section g') || 
               lowerFieldName.match(/^g[_\s\.]/) || 
               lowerFieldName.match(/^sectiong/i) ||
               fieldLabel.includes('section g')) &&
               !lowerFieldName.includes('signature')) {
        this.allSteps[6].fields.push(fieldName);
        assigned = true;
      }
      // Section H patterns (index 7 in allSteps) - INCLUDE signature fields
      else if (searchText.includes('section h') || 
               lowerFieldName.match(/^h[_\s\.]/) || 
               lowerFieldName.match(/^sectionh/i) ||
               fieldLabel.includes('section h') ||
               lowerFieldName.includes('signature')) {
        this.allSteps[7].fields.push(fieldName);
        assigned = true;
      }
      
      // If no match found, log it for debugging (don't assign to Section B by default)
      if (!assigned) {
        console.warn(`Field "${fieldName}" (label: "${this.getFieldLabel(fieldName)}") could not be assigned to any section`);
      }
    });
    
    console.log('Organized fields into steps:', this.allSteps.map(s => ({
      title: s.title,
      fieldCount: s.fields.length,
      fields: s.fields
    })));
    
    // Log Section D fields specifically to help with table mapping
    const sectionDFields = this.allSteps.find(s => s.id === 'section-d')?.fields || [];
    console.log('=== SECTION D FIELDS FROM PDF ===');
    console.log('Total fields:', sectionDFields.length);
    sectionDFields.forEach((field, index) => {
      console.log(`${index + 1}. ${field}`);
    });
    console.log('================================');
    
    // Update visible steps after organizing
    this.updateVisibleSteps();
  }
  
  nextStep() {
    const nextIndex = this.getNextEnabledStep();
    if (nextIndex !== this.currentStep()) {
      this.currentStep.set(nextIndex);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      
      // Scroll active item into view in the stepper nav
      setTimeout(() => {
        const activeItem = document.querySelector('.stepper-item.active');
        if (activeItem) {
          activeItem.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
        // Reinitialize signature canvases if entering signature section
        this.initializeSignatureCanvases();
      }, 100);
    }
  }
  
  previousStep() {
    const prevIndex = this.getPreviousEnabledStep();
    if (prevIndex !== this.currentStep()) {
      this.currentStep.set(prevIndex);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      
      // Scroll active item into view in the stepper nav
      setTimeout(() => {
        const activeItem = document.querySelector('.stepper-item.active');
        if (activeItem) {
          activeItem.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
      }, 100);
    }
  }
  
  goToStep(stepIndex: number) {
    const step = this.steps()[stepIndex];
    if (step && this.isStepEnabled(step.id)) {
      this.currentStep.set(stepIndex);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      
      // Scroll active item into view in the stepper nav
      setTimeout(() => {
        const activeItem = document.querySelector('.stepper-item.active');
        if (activeItem) {
          activeItem.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
      }, 100);
    }
  }
  
  canGoNext(): boolean {
    const nextIndex = this.getNextEnabledStep();
    return nextIndex !== this.currentStep();
  }
  
  canGoPrevious(): boolean {
    const prevIndex = this.getPreviousEnabledStep();
    return prevIndex !== this.currentStep();
  }
  
  isFieldInCurrentStep(fieldName: string): boolean {
    const currentStepFields = this.steps()[this.currentStep()]?.fields || [];
    return currentStepFields.includes(fieldName);
  }
  
  getCurrentStepFields(): string[] {
    return this.steps()[this.currentStep()]?.fields || [];
  }
  
  getCurrentStepTextFields(): string[] {
    return this.getCurrentStepFields().filter(f => this.textFields().includes(f));
  }
  
  getCurrentStepCheckboxes(): string[] {
    return this.getCurrentStepFields().filter(f => this.checkboxes().includes(f));
  }
  
  getCurrentStepDropdowns(): string[] {
    return this.getCurrentStepFields().filter(f => this.dropdowns().includes(f));
  }

  /**
   * Check if a field is the Additional Comments field
   */
  isCommentField(fieldName: string): boolean {
    const lowerFieldName = fieldName.toLowerCase();
    const fieldLabel = this.getFieldLabel(fieldName).toLowerCase();
    const searchText = lowerFieldName + ' ' + fieldLabel;
    
    return searchText.includes('additional comment') || 
           searchText.includes('additionalcomments') ||
           (searchText.includes('comment') && 
            !searchText.includes('section f') && 
            !searchText.includes('section g') && 
            !searchText.includes('section h') &&
            !searchText.includes('section d'));
  }

  /**
   * Get field pairs that should be displayed on the same line
   */
  getFieldPairs(): { [key: string]: string } {
    return {
      'vatno': 'idno',
      'busno': 'busno2',
      'mobileno': 'mobileno2',
      'email': 'email2'
    };
  }

  /**
   * Get field triples (3 fields per row)
   */
  getFieldTriples(): { [key: string]: string[] } {
    return {
      'tradingas': ['accountsperson', 'authorisedperson'],
      'streetaddress': ['streetaddress2', 'areacode']
    };
  }

  /**
   * Check if a field is the first in a pair
   */
  isFirstInPair(fieldName: string): boolean {
    const lowerFieldName = fieldName.toLowerCase().replace(/^section\s*[a-h]\.?\s*/i, '').trim();
    return Object.keys(this.getFieldPairs()).includes(lowerFieldName);
  }

  /**
   * Check if a field is the first in a triple
   */
  isFirstInTriple(fieldName: string): boolean {
    const lowerFieldName = fieldName.toLowerCase().replace(/^section\s*[a-h]\.?\s*/i, '').trim();
    return Object.keys(this.getFieldTriples()).includes(lowerFieldName);
  }

  /**
   * Get the paired field name
   */
  getPairedField(fieldName: string): string | null {
    const lowerFieldName = fieldName.toLowerCase().replace(/^section\s*[a-h]\.?\s*/i, '').trim();
    const pairs = this.getFieldPairs();
    const pairedFieldName = pairs[lowerFieldName];
    
    if (!pairedFieldName) return null;
    
    // Find the actual field name in the form that matches the paired field
    const allFields = this.getCurrentStepTextFields();
    return allFields.find(f => 
      f.toLowerCase().replace(/^section\s*[a-h]\.?\s*/i, '').trim() === pairedFieldName
    ) || null;
  }

  /**
   * Get the triple fields (2nd and 3rd fields in a row)
   */
  getTripleFields(fieldName: string): string[] {
    const lowerFieldName = fieldName.toLowerCase().replace(/^section\s*[a-h]\.?\s*/i, '').trim();
    const triples = this.getFieldTriples();
    const tripleFieldNames = triples[lowerFieldName];
    
    if (!tripleFieldNames) return [];
    
    // Find the actual fields in the form
    const allFields = this.getCurrentStepTextFields();
    return tripleFieldNames.map(name => 
      allFields.find(f => 
        f.toLowerCase().replace(/^section\s*[a-h]\.?\s*/i, '').trim() === name
      )
    ).filter(f => f !== undefined) as string[];
  }

  /**
   * Check if a field is the second in a pair (should be hidden)
   */
  isSecondInPair(fieldName: string): boolean {
    const lowerFieldName = fieldName.toLowerCase().replace(/^section\s*[a-h]\.?\s*/i, '').trim();
    const pairs = this.getFieldPairs();
    const triples = this.getFieldTriples();
    
    // Check if it's a second field in a pair
    if (Object.values(pairs).includes(lowerFieldName)) return true;
    
    // Check if it's a second or third field in a triple
    for (const tripleFields of Object.values(triples)) {
      if (tripleFields.includes(lowerFieldName)) return true;
    }
    
    return false;
  }

  /**
   * Check if a field is a signature field
   */
  isSignatureField(fieldName: string): boolean {
    const lowerFieldName = fieldName.toLowerCase();
    return lowerFieldName.includes('signature');
  }

  /**
   * Get service types and their PDF abbreviations for Section D table
   */
  getServiceTypes(): Array<{display: string, abbrev: string}> {
    return [
      { display: 'SOHO Telephony', abbrev: 'SOHO' },
      { display: 'Fixed Cellular Routing', abbrev: 'FCR' },
      { display: 'Full Suite Telephony', abbrev: 'FST_Phone' },
      { display: 'FLTE / 5G Business', abbrev: 'FLTE50GB' },
      { display: 'Dedicated Voice - No Data', abbrev: 'Dedicated Voice 2 ND' },
      { display: 'Dedicated Voice - With Data', abbrev: 'Dedicated Voice 2 WD' },
      { display: 'Huge Integrated Voice', abbrev: 'HIV' },
      { display: 'Hosted Telephony', abbrev: 'HostedTelephony' },
      { display: 'Mikrotik Router', abbrev: 'MikrotikRouter' },
      { display: 'FLTE Router', abbrev: 'FLTERouter' },
      { display: 'X-POL2 LTE Antenna', abbrev: 'X-POL2 LTE Antenna' },
      { display: 'SME Flex', abbrev: 'SME Flex' },
      { display: 'Service and Maintenance', abbrev: 'SandM' },
      { display: '', abbrev: 'Other 3' }, // Empty row
      { display: '', abbrev: 'Other 4' }  // Empty row
    ];
  }

  /**
   * Get Section D field name for a service and column
   * Maps column names to actual PDF field names
   */
  getSectionDField(serviceAbbrev: string, column: string): string {
    // Map of column keys to possible PDF field name patterns
    const columnVariations: {[key: string]: string[]} = {
      'description': ['Service Description'],
      'new': ['QuantityN'],
      'additional': ['QuantityA', 'Quantity.A'],
      'renewal': ['QuantityR', 'Quantity.R'],
      'migration': ['QuantityM'],
      'initialPeriod': ['InitialPeriod', 'IP'],
      'unlimited': ['LineRental', 'LR'],
      'lineOnly': ['LineRental2', 'LR2'],
      'monthly': ['Month to Month Hardware', 'M'],
      'cash': ['Cash Hardware', 'R'],
      'activation': ['ActivationFee'],
      'install': ['InstallFee', 'IF'],
      'simCard': ['Sim']
    };
    
    const possibleColumns = columnVariations[column] || [];
    if (possibleColumns.length === 0) return '';
    
    const allFields = this.getCurrentStepTextFields();
    
    // Try each variation
    for (const colName of possibleColumns) {
      const variations = [
        `SectionD.${serviceAbbrev}.${colName}`,
        `SectionD.${serviceAbbrev}.Quantity.${colName.replace('Quantity', '')}`,
      ];
      
      for (const variation of variations) {
        const found = allFields.find(f => f === variation);
        if (found) return found;
      }
    }
    
    // Try partial match as last resort
    for (const colName of possibleColumns) {
      const partialMatch = allFields.find(f => 
        f.toLowerCase().includes(serviceAbbrev.toLowerCase()) && 
        f.includes(colName)
      );
      if (partialMatch) return partialMatch;
    }
    
    return '';
  }

  /**
   * Check if field is part of Section D table
   * All Section D fields should be in the table, so we hide all of them from appearing below
   */
  isSectionDTableField(fieldName: string): boolean {
    // All Section D fields should be considered table fields
    // This prevents any Section D fields from showing below the table
    const lowerFieldName = fieldName.toLowerCase();
    return lowerFieldName.includes('sectiond');
  }

  /**
   * Initialize signature canvases for drawing
   */
  initializeSignatureCanvases() {
    const signatureFields = this.textFields().filter(f => this.isSignatureField(f));
    
    signatureFields.forEach(fieldName => {
      const canvas = document.getElementById(`signature-${fieldName}`) as HTMLCanvasElement;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          // Set up canvas properties
          ctx.strokeStyle = '#000';
          ctx.lineWidth = 2;
          ctx.lineCap = 'round';
          ctx.lineJoin = 'round';
          
          const canvasData = {
            canvas,
            ctx,
            isDrawing: false
          };
          
          this.signatureCanvases.set(fieldName, canvasData);
          
          // Mouse events
          canvas.addEventListener('mousedown', (e) => this.startDrawing(e, fieldName));
          canvas.addEventListener('mousemove', (e) => this.draw(e, fieldName));
          canvas.addEventListener('mouseup', () => this.stopDrawing(fieldName));
          canvas.addEventListener('mouseout', () => this.stopDrawing(fieldName));
          
          // Touch events for mobile
          canvas.addEventListener('touchstart', (e) => this.startDrawing(e, fieldName));
          canvas.addEventListener('touchmove', (e) => this.draw(e, fieldName));
          canvas.addEventListener('touchend', () => this.stopDrawing(fieldName));
        }
      }
    });
  }

  /**
   * Start drawing on signature canvas
   */
  private startDrawing(e: MouseEvent | TouchEvent, fieldName: string) {
    const canvasData = this.signatureCanvases.get(fieldName);
    if (!canvasData) return;
    
    canvasData.isDrawing = true;
    const coords = this.getCoordinates(e, canvasData.canvas);
    canvasData.ctx.beginPath();
    canvasData.ctx.moveTo(coords.x, coords.y);
    e.preventDefault();
  }

  /**
   * Draw on signature canvas
   */
  private draw(e: MouseEvent | TouchEvent, fieldName: string) {
    const canvasData = this.signatureCanvases.get(fieldName);
    if (!canvasData || !canvasData.isDrawing) return;
    
    const coords = this.getCoordinates(e, canvasData.canvas);
    canvasData.ctx.lineTo(coords.x, coords.y);
    canvasData.ctx.stroke();
    
    // Save signature data to form
    const dataUrl = canvasData.canvas.toDataURL('image/png');
    this.form.patchValue({ [fieldName]: dataUrl });
    
    e.preventDefault();
  }

  /**
   * Stop drawing on signature canvas
   */
  private stopDrawing(fieldName: string) {
    const canvasData = this.signatureCanvases.get(fieldName);
    if (!canvasData) return;
    
    canvasData.isDrawing = false;
    canvasData.ctx.closePath();
  }

  /**
   * Get mouse/touch coordinates relative to canvas
   */
  private getCoordinates(e: MouseEvent | TouchEvent, canvas: HTMLCanvasElement): { x: number, y: number } {
    const rect = canvas.getBoundingClientRect();
    
    if (e instanceof MouseEvent) {
      return {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top
      };
    } else {
      const touch = e.touches[0];
      return {
        x: touch.clientX - rect.left,
        y: touch.clientY - rect.top
      };
    }
  }

  /**
   * Clear signature canvas
   */
  clearSignature(fieldName: string) {
    const canvasData = this.signatureCanvases.get(fieldName);
    if (canvasData) {
      canvasData.ctx.clearRect(0, 0, canvasData.canvas.width, canvasData.canvas.height);
      this.form.patchValue({ [fieldName]: '' });
    }
  }

  /**
   * Load PDF form fields from the backend
   */
  loadPdfFields() {
    this.loadingFields.set(true);
    this.pdfService.getFormFields().subscribe({
      next: (response) => {
        if (response.success && response.fields) {
          const fields = response.fields;
          
          // Check if there's a message about no fields
          if (fields.message) {
            this.error.set(fields.message);
            this.loadingFields.set(false);
            return;
          }
          
          // Check if we have any fields
          const totalFields = (fields.textFields?.length || 0) + 
                             (fields.checkboxes?.length || 0) + 
                             (fields.dropdowns?.length || 0) + 
                             (fields.radioGroups?.length || 0);
          
          if (totalFields === 0) {
            this.error.set('No form fields found in the PDF. The PDF may not have interactive form fields. Please configure manual field mapping in the backend configuration.');
            this.loadingFields.set(false);
            return;
          }
          
          this.pdfFields.set(fields.allFields || []);
          this.textFields.set(fields.textFields || []);
          this.checkboxes.set(fields.checkboxes || []);
          this.dropdowns.set(fields.dropdowns || []);
          this.buildForm(fields);
          // Organize fields into steps after they're loaded
          this.organizeFieldsIntoSteps();
        }
        this.loadingFields.set(false);
      },
      error: (err) => {
        console.error('Error loading PDF fields:', err);
        this.error.set('Failed to load PDF form fields. Please make sure the backend server is running.');
        this.loadingFields.set(false);
      }
    });
  }

  /**
   * Initialize the form with email field
   */
  initializeForm() {
    this.form = this.fb.group({
      businessPartnerName: [{ value: 'Porium Group', disabled: true }], // Section A field - prefilled and disabled
      applicationType: [null], // Section A selection
      downloadOnly: [false] // Add download option
    });
  }

  /**
   * Build form controls based on PDF fields
   */
  buildForm(fields: { textFields: string[]; checkboxes: string[]; dropdowns: string[]; radioGroups: string[] }) {
    // Add text field controls
    fields.textFields.forEach(fieldName => {
      this.form.addControl(fieldName, this.fb.control(''));
    });

    // Add checkbox controls
    fields.checkboxes.forEach(fieldName => {
      this.form.addControl(fieldName, this.fb.control(false));
    });

    // Add dropdown controls
    fields.dropdowns.forEach(fieldName => {
      this.form.addControl(fieldName, this.fb.control(''));
    });

    // Add radio group controls
    fields.radioGroups.forEach(fieldName => {
      this.form.addControl(fieldName, this.fb.control(''));
    });
  }

  /**
   * Get a human-readable label from field name
   * Removes section prefixes (Section A, Section B, etc.) and formats properly
   */
  getFieldLabel(fieldName: string): string {
    let label = fieldName;
    
    // Handle specific field name mappings first
    const fieldMappings: { [key: string]: string } = {
      'existingaccountnumber': 'Existing Account Number',
      'areacode': 'Area Code',
      'tradingas': 'Trading As',
      'busno2': 'Business Phone 2',
      'busno': 'Business Phone',
      'mobileno2': 'Mobile Number 2',
      'vatno': 'VAT Number',
      'mobileno': 'Mobile Number',
      'email2': 'Email 2',
      'accountsperson': 'Accounts Person',
      'idno': 'ID No',
      'streetaddress': 'Street Address',
      'streetaddress2': 'Street Address 2'
    };
    
    // Check for exact matches (case-insensitive)
    const lowerLabel = label.toLowerCase().replace(/^section\s*[a-h]\.?\s*/i, '').trim();
    if (fieldMappings[lowerLabel]) {
      return fieldMappings[lowerLabel];
    }
    
    // Remove section prefixes - handles "Section B.", "SectionB", "Section B ", "SectionB.", etc.
    // Case insensitive, handles with or without spaces
    label = label.replace(/^Section\s*[A-H]\.?\s*/i, '');
    
    // Remove any remaining "Section X" patterns anywhere in the string
    label = label.replace(/Section\s*[A-H]\.?\s*/gi, '');
    
    // Replace underscores, dots, and hyphens with spaces
    label = label.replace(/[._-]/g, ' ');
    
    // Convert camelCase to spaced words (e.g., "BusinessName" -> "Business Name")
    label = label.replace(/([a-z])([A-Z])/g, '$1 $2');
    
    // Handle all caps words followed by lowercase (e.g., "IDnumber" -> "ID number")
    label = label.replace(/([A-Z]{2,})([a-z])/g, '$1 $2');
    
    // Handle lowercase word followed by uppercase (e.g., "existingAccount" -> "existing Account")
    // This is already handled by the first regex, but let's be explicit
    
    // Now handle concatenated lowercase words (e.g., "Existingaccountnumber" -> "Existing Account Number")
    // Split on common word boundaries - include plurals
    const commonWords = ['account', 'accounts', 'number', 'numbers', 'name', 'names', 'email', 'emails', 'address', 'addresses', 'phone', 'phones', 'date', 'dates', 'time', 'times', 'existing', 'new', 'business', 'contact', 'contacts', 'company', 'companies', 'service', 'services', 'order', 'orders', 'debit', 'authority', 'authorities', 'signature', 'signatures', 'schedule', 'schedules', 'additional', 'comment', 'comments', 'site', 'sites', 'information', 'partner', 'partners', 'subscriber', 'subscribers', 'telecoms'];
    
    // Try to split on common words (case insensitive) - match whole words only
    for (const word of commonWords) {
      // Match word boundaries to avoid splitting "comments" into "comment" and "s"
      const regex = new RegExp(`\\b(${word})\\b`, 'gi');
      label = label.replace(regex, ' $1 ');
    }
    
    // Split into words and capitalize properly
    label = label
      .split(/\s+/)
      .filter(word => word.length > 0) // Remove empty strings
      .map(word => {
        // If word is all caps and longer than 1 char, keep as acronym
        if (word === word.toUpperCase() && word.length > 1 && word.length <= 4) {
          return word;
        }
        // Otherwise capitalize first letter, lowercase the rest
        return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
      })
      .join(' ')
      .trim();
    
    // Clean up multiple spaces
    label = label.replace(/\s+/g, ' ');
    
    // Debug log (can be removed later)
    if (label !== fieldName) {
      console.log(`Field label transformed: "${fieldName}" -> "${label}"`);
    }
    
    return label || fieldName; // Fallback to original if empty
  }

  /**
   * Handle form submission
   */
  onSubmit() {
    const formValue = this.form.value;
    const downloadOnly = formValue.downloadOnly || false;
    
    // Hardcoded email address
    const recipientEmail = 'info@poriumgroup.co.za';

    // Validate other form fields
    const otherFieldsValid = Object.keys(this.form.controls)
      .filter(key => key !== 'downloadOnly' && key !== 'businessPartnerName' && key !== 'applicationType')
      .every(key => {
        const control = this.form.get(key);
        return !control || control.valid;
      });

    if (!otherFieldsValid) {
      this.markFormGroupTouched(this.form);
      return;
    }

    this.loading.set(true);
    this.error.set(null);
    this.success.set(null);
    
    // Remove downloadOnly, businessPartnerName, and applicationType from formData as they're not PDF fields
    const { downloadOnly: __, businessPartnerName: ___, applicationType: ____, ...formData } = formValue;

    this.pdfService.submitForm(formData, recipientEmail, downloadOnly).subscribe({
      next: (response) => {
        this.loading.set(false);
        if (response.success) {
          if (downloadOnly) {
            this.success.set('PDF filled and downloaded successfully!');
            // Reset downloadOnly flag after download
            this.downloadOnly.set(false);
            this.form.patchValue({ downloadOnly: false });
          } else {
            this.success.set('PDF filled and emailed successfully to info@poriumgroup.co.za!');
            // Reset form after email submission
            this.form.reset();
            this.form.patchValue({ 
              businessPartnerName: 'Porium Group',
              applicationType: this.applicationType()
            });
            // Re-disable business partner name
            this.form.get('businessPartnerName')?.disable();
          }
        } else {
          this.error.set(response.error || 'Failed to process form');
        }
      },
      error: (err) => {
        this.loading.set(false);
        this.error.set(err.error?.error || 'An error occurred while processing your request');
        console.error('Form submission error:', err);
      }
    });
  }

  /**
   * Clear a form field value
   */
  clearField(fieldName: string) {
    const control = this.form.get(fieldName);
    if (control) {
      // Special handling for business partner name - reset to default
      if (fieldName === 'businessPartnerName') {
        control.setValue('Porium Group');
        control.disable();
        return;
      }
      
      // Special handling for signature fields
      if (this.isSignatureField(fieldName)) {
        this.clearSignature(fieldName);
        return;
      }
      
      // Set appropriate default value based on field type
      if (this.checkboxes().includes(fieldName)) {
        control.setValue(false);
      } else {
        control.setValue('');
      }
      control.markAsUntouched();
      control.markAsPristine();
    }
  }

  /**
   * Mark all form controls as touched to show validation errors
   */
  private markFormGroupTouched(formGroup: FormGroup) {
    Object.keys(formGroup.controls).forEach(key => {
      const control = formGroup.get(key);
      control?.markAsTouched();
    });
  }

  /**
   * Check if a field has validation errors
   */
  hasError(fieldName: string): boolean {
    const control = this.form.get(fieldName);
    return !!(control && control.invalid && control.touched);
  }

  /**
   * Get error message for a field
   */
  getErrorMessage(fieldName: string): string {
    const control = this.form.get(fieldName);
    if (control?.hasError('required')) {
      return 'This field is required';
    }
    if (control?.hasError('email')) {
      return 'Invalid email format';
    }
    return '';
  }
}

