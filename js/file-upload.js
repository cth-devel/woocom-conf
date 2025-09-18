// File Upload functionality for WooCommerce Configuration Form

class FileUploadManager {
    constructor() {
        this.maxFileSize = 5 * 1024 * 1024; // 5MB
        this.allowedTypes = {
            'image/png': ['.png'],
            'image/jpeg': ['.jpg', '.jpeg'],
            'image/svg+xml': ['.svg'],
            'image/x-icon': ['.ico'],
            'image/vnd.microsoft.icon': ['.ico']
        };
        this.uploadedFiles = {};
        this.init();
    }

    init() {
        this.setupFileUploadZones();
        this.setupDragAndDrop();
    }

    // Setup file upload zones
    setupFileUploadZones() {
        const uploadZones = document.querySelectorAll('.file-upload-zone');
        
        uploadZones.forEach(zone => {
            const fileInput = zone.querySelector('input[type="file"]');
            const browseLink = zone.querySelector('.file-link');
            
            // Click to browse
            zone.addEventListener('click', () => fileInput.click());
            browseLink.addEventListener('click', (e) => {
                e.stopPropagation();
                fileInput.click();
            });
            
            // File input change
            fileInput.addEventListener('change', (e) => this.handleFileSelect(e, zone));
        });
    }

    // Setup drag and drop functionality
    setupDragAndDrop() {
        const uploadZones = document.querySelectorAll('.file-upload-zone');
        
        uploadZones.forEach(zone => {
            // Prevent default drag behaviors
            ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
                zone.addEventListener(eventName, this.preventDefaults, false);
                document.body.addEventListener(eventName, this.preventDefaults, false);
            });
            
            // Highlight drop area when item is dragged over it
            ['dragenter', 'dragover'].forEach(eventName => {
                zone.addEventListener(eventName, () => this.highlight(zone), false);
            });
            
            ['dragleave', 'drop'].forEach(eventName => {
                zone.addEventListener(eventName, () => this.unhighlight(zone), false);
            });
            
            // Handle dropped files
            zone.addEventListener('drop', (e) => this.handleDrop(e, zone), false);
        });
    }

    // Prevent default drag behaviors
    preventDefaults(e) {
        e.preventDefault();
        e.stopPropagation();
    }

    // Highlight drop zone
    highlight(zone) {
        zone.classList.add('dragover');
    }

    // Remove highlight from drop zone
    unhighlight(zone) {
        zone.classList.remove('dragover');
    }

    // Handle dropped files
    handleDrop(e, zone) {
        const dt = e.dataTransfer;
        const files = dt.files;
        
        if (files.length > 0) {
            this.handleFiles(files, zone);
        }
    }

    // Handle file selection
    handleFileSelect(e, zone) {
        const files = e.target.files;
        if (files.length > 0) {
            this.handleFiles(files, zone);
        }
    }

    // Handle multiple files
    handleFiles(files, zone) {
        Array.from(files).forEach(file => {
            this.processFile(file, zone);
        });
    }

    // Process individual file
    processFile(file, zone) {
        // Validate file
        const validation = this.validateFile(file);
        if (!validation.valid) {
            this.showError(validation.message, zone);
            return;
        }
        
        // Create file preview
        this.createFilePreview(file, zone);
        
        // Store file data
        const fileInput = zone.querySelector('input[type="file"]');
        const fieldName = fileInput.name;
        this.uploadedFiles[fieldName] = file;
        
        // Update zone appearance
        zone.classList.add('has-file');
        this.updateZoneText(zone, file);
        
        // Show success message
        this.showSuccess(`File "${file.name}" uploaded successfully`, zone);
    }

    // Validate file
    validateFile(file) {
        // Check file size
        if (file.size > this.maxFileSize) {
            return {
                valid: false,
                message: `File size must be less than ${this.formatFileSize(this.maxFileSize)}`
            };
        }
        
        // Check file type
        const fileExtension = '.' + file.name.split('.').pop().toLowerCase();
        const mimeType = file.type;
        
        if (!this.allowedTypes[mimeType] || !this.allowedTypes[mimeType].includes(fileExtension)) {
            const allowedExtensions = Object.values(this.allowedTypes).flat().join(', ');
            return {
                valid: false,
                message: `File type not allowed. Allowed types: ${allowedExtensions}`
            };
        }
        
        return { valid: true };
    }

    // Create file preview
    createFilePreview(file, zone) {
        // Remove existing preview
        const existingPreview = zone.querySelector('.file-preview');
        if (existingPreview) {
            existingPreview.remove();
        }
        
        // Create new preview
        const preview = document.createElement('div');
        preview.className = 'file-preview';
        
        if (file.type.startsWith('image/')) {
            const img = document.createElement('img');
            img.src = URL.createObjectURL(file);
            img.alt = file.name;
            preview.appendChild(img);
        } else {
            const icon = document.createElement('i');
            icon.className = 'fas fa-file';
            icon.style.fontSize = '24px';
            icon.style.color = 'var(--gray-400)';
            preview.appendChild(icon);
        }
        
        const info = document.createElement('div');
        info.className = 'file-preview-info';
        
        const name = document.createElement('div');
        name.className = 'file-preview-name';
        name.textContent = file.name;
        
        const size = document.createElement('div');
        size.className = 'file-preview-size';
        size.textContent = this.formatFileSize(file.size);
        
        info.appendChild(name);
        info.appendChild(size);
        preview.appendChild(info);
        
        const removeBtn = document.createElement('button');
        removeBtn.className = 'file-preview-remove';
        removeBtn.innerHTML = '<i class="fas fa-times"></i>';
        removeBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            this.removeFile(zone);
        });
        
        preview.appendChild(removeBtn);
        zone.appendChild(preview);
    }

    // Update zone text
    updateZoneText(zone, file) {
        const text = zone.querySelector('p');
        if (text) {
            text.innerHTML = `
                <i class="fas fa-check-circle" style="color: var(--success-color);"></i>
                <span>File uploaded: ${file.name}</span>
            `;
        }
    }

    // Remove file
    removeFile(zone) {
        const fileInput = zone.querySelector('input[type="file"]');
        const fieldName = fileInput.name;
        
        // Clear file input
        fileInput.value = '';
        
        // Remove from uploaded files
        delete this.uploadedFiles[fieldName];
        
        // Remove preview
        const preview = zone.querySelector('.file-preview');
        if (preview) {
            preview.remove();
        }
        
        // Reset zone appearance
        zone.classList.remove('has-file');
        this.resetZoneText(zone);
        
        // Clear any error/success messages
        this.clearMessages(zone);
    }

    // Reset zone text
    resetZoneText(zone) {
        const text = zone.querySelector('p');
        if (text) {
            text.innerHTML = `
                Drag & drop your file here or <span class="file-link">browse</span>
            `;
        }
    }

    // Show error message
    showError(message, zone) {
        this.clearMessages(zone);
        
        const errorDiv = document.createElement('div');
        errorDiv.className = 'alert alert-danger';
        errorDiv.innerHTML = `
            <i class="fas fa-exclamation-circle"></i>
            <span>${message}</span>
        `;
        
        zone.appendChild(errorDiv);
        
        // Auto remove after 5 seconds
        setTimeout(() => {
            if (errorDiv.parentNode) {
                errorDiv.remove();
            }
        }, 5000);
    }

    // Show success message
    showSuccess(message, zone) {
        this.clearMessages(zone);
        
        const successDiv = document.createElement('div');
        successDiv.className = 'alert alert-success';
        successDiv.innerHTML = `
            <i class="fas fa-check-circle"></i>
            <span>${message}</span>
        `;
        
        zone.appendChild(successDiv);
        
        // Auto remove after 3 seconds
        setTimeout(() => {
            if (successDiv.parentNode) {
                successDiv.remove();
            }
        }, 3000);
    }

    // Clear all messages
    clearMessages(zone) {
        const messages = zone.querySelectorAll('.alert');
        messages.forEach(message => message.remove());
    }

    // Format file size
    formatFileSize(bytes) {
        if (bytes === 0) return '0 Bytes';
        
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }

    // Get uploaded files
    getUploadedFiles() {
        return this.uploadedFiles;
    }

    // Clear all files
    clearAllFiles() {
        this.uploadedFiles = {};
        const previews = document.querySelectorAll('.file-preview');
        previews.forEach(preview => preview.remove());
        
        const zones = document.querySelectorAll('.file-upload-zone');
        zones.forEach(zone => {
            zone.classList.remove('has-file');
            this.resetZoneText(zone);
            this.clearMessages(zone);
            
            const fileInput = zone.querySelector('input[type="file"]');
            if (fileInput) {
                fileInput.value = '';
            }
        });
    }

    // Convert file to base64
    fileToBase64(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.readAsDataURL(file);
            reader.onload = () => resolve(reader.result);
            reader.onerror = error => reject(error);
        });
    }

    // Get file data for form submission
    async getFileData() {
        const fileData = {};
        
        for (const [fieldName, file] of Object.entries(this.uploadedFiles)) {
            try {
                const base64 = await this.fileToBase64(file);
                fileData[fieldName] = {
                    name: file.name,
                    size: file.size,
                    type: file.type,
                    data: base64
                };
            } catch (error) {
                console.error(`Error processing file ${fieldName}:`, error);
            }
        }
        
        return fileData;
    }
}

// Initialize file upload manager when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.fileUploadManager = new FileUploadManager();
});

// Export for use in main form
window.FileUploadManager = FileUploadManager;
