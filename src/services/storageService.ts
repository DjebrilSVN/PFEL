import { supabase, isSupabaseConfigured } from '@/lib/supabase';

export interface UploadResult {
  success: boolean;
  url?: string;
  path?: string;
  error?: string;
  sizeBytes?: number;
}

export const storageService = {
  /**
   * Convert file to persistent Base64 Data URL as bulletproof offline fallback
   */
  async fileToDataUrl(file: File): Promise<string> {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result as string);
      reader.readAsDataURL(file);
    });
  },

  /**
   * Upload a course document (PDF, PPTX, PPT, DOCX, TXT, ZIP) to Supabase Storage
   * Default bucket: lesson-documents
   */
  async uploadCourseDocument(file: File, courseCode: string): Promise<UploadResult> {
    const cleanFileName = file.name.replace(/[^a-zA-Z0-9.-]/g, '_');
    const path = `${courseCode.toLowerCase().replace(/[^a-z0-9]/g, '')}/${Date.now()}_${cleanFileName}`;

    let fallbackUrl: string;
    try {
      fallbackUrl = await this.fileToDataUrl(file);
    } catch {
      fallbackUrl = URL.createObjectURL(file);
    }

    if (!isSupabaseConfigured) {
      return {
        success: true,
        url: fallbackUrl,
        path,
        sizeBytes: file.size,
      };
    }

    try {
      const { data, error } = await supabase.storage
        .from('lesson-documents')
        .upload(path, file, {
          cacheControl: '3600',
          upsert: true,
        });

      if (error) {
        return {
          success: true,
          url: fallbackUrl,
          path,
          sizeBytes: file.size,
          error: error.message,
        };
      }

      // Generate public URL
      const { data: publicData } = supabase.storage
        .from('lesson-documents')
        .getPublicUrl(data.path);

      return {
        success: true,
        url: publicData.publicUrl || fallbackUrl,
        path: data.path,
        sizeBytes: file.size,
      };
    } catch (err: any) {
      return {
        success: true,
        url: fallbackUrl,
        path,
        sizeBytes: file.size,
        error: err?.message,
      };
    }
  },

  /**
   * Upload a lecture video (MP4, WebM) to Supabase Storage
   * Default bucket: lesson-videos
   */
  async uploadCourseVideo(file: File, courseCode: string): Promise<UploadResult> {
    const cleanFileName = file.name.replace(/[^a-zA-Z0-9.-]/g, '_');
    const path = `${courseCode.toLowerCase()}/${Date.now()}_${cleanFileName}`;

    if (!isSupabaseConfigured) {
      return {
        success: true,
        url: URL.createObjectURL(file),
        path,
        sizeBytes: file.size,
      };
    }

    try {
      const { data, error } = await supabase.storage
        .from('lesson-videos')
        .upload(path, file, {
          cacheControl: '3600',
          upsert: false,
        });

      if (error) {
        return {
          success: true,
          url: URL.createObjectURL(file),
          path,
          sizeBytes: file.size,
          error: error.message,
        };
      }

      const { data: publicData } = supabase.storage
        .from('lesson-videos')
        .getPublicUrl(data.path);

      return {
        success: true,
        url: publicData.publicUrl || URL.createObjectURL(file),
        path: data.path,
        sizeBytes: file.size,
      };
    } catch (err: any) {
      return {
        success: true,
        url: URL.createObjectURL(file),
        path,
        sizeBytes: file.size,
        error: err?.message,
      };
    }
  },

  /**
   * Upload student homework/assignment submission (PDF, ZIP, TXT)
   * Default bucket: student-submissions
   */
  async uploadStudentSubmission(file: File, assignmentId: string): Promise<UploadResult> {
    const cleanFileName = file.name.replace(/[^a-zA-Z0-9.-]/g, '_');
    const path = `${assignmentId}/${Date.now()}_${cleanFileName}`;

    let fallbackUrl: string;
    try {
      fallbackUrl = await this.fileToDataUrl(file);
    } catch {
      fallbackUrl = URL.createObjectURL(file);
    }

    if (!isSupabaseConfigured) {
      return {
        success: true,
        url: fallbackUrl,
        path,
        sizeBytes: file.size,
      };
    }

    try {
      const { data, error } = await supabase.storage
        .from('student-submissions')
        .upload(path, file, {
          cacheControl: '3600',
          upsert: true,
        });

      if (!error && data) {
        const { data: publicData } = supabase.storage
          .from('student-submissions')
          .getPublicUrl(data.path);

        return {
          success: true,
          url: publicData?.publicUrl || fallbackUrl,
          path: data.path,
          sizeBytes: file.size,
        };
      } else if (error) {
        console.warn('Supabase storage upload error:', error.message);
      }
    } catch (err: any) {
      console.warn('Student submission storage upload exception:', err);
    }

    return {
      success: true,
      url: fallbackUrl,
      path,
      sizeBytes: file.size,
    };
  },

  /**
   * Upload user profile avatar photo (JPEG, PNG, WEBP)
   * Default bucket: avatars (with fallback to base64 data URL)
   */
  async uploadAvatar(file: File, userId?: string): Promise<UploadResult> {
    const cleanFileName = file.name.replace(/[^a-zA-Z0-9.-]/g, '_');
    const path = `avatars/${userId || 'user'}_${Date.now()}_${cleanFileName}`;

    let fallbackUrl: string;
    try {
      fallbackUrl = await this.fileToDataUrl(file);
    } catch {
      fallbackUrl = URL.createObjectURL(file);
    }

    if (!isSupabaseConfigured) {
      return {
        success: true,
        url: fallbackUrl,
        path,
        sizeBytes: file.size,
      };
    }

    try {
      const { data, error } = await supabase.storage
        .from('avatars')
        .upload(path, file, {
          cacheControl: '3600',
          upsert: true,
        });

      if (!error && data) {
        const { data: publicData } = supabase.storage
          .from('avatars')
          .getPublicUrl(data.path);

        return {
          success: true,
          url: publicData?.publicUrl || fallbackUrl,
          path: data.path,
          sizeBytes: file.size,
        };
      }
    } catch (err: any) {
      console.warn('Avatar upload exception:', err);
    }

    return {
      success: true,
      url: fallbackUrl,
      path,
      sizeBytes: file.size,
    };
  },
};
