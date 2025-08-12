// lib/xanoClient.ts

// ============================================================================
// TypeScript Data Models
// ============================================================================

export interface User {
  id: number;
  email: string;
  first_name: string;
  last_name: string;
  organization_id: number;
  role: string;
}

export interface AuthResponse {
  authToken: string;
  user: User;
}

export interface Animal {
  id: number;
  name: string;
  species: string;
  breed: string;
  age: string;
  gender: string;
  status: 'available' | 'adopted' | 'pending' | 'medical';
  image: string;
  images?: string[];
  location: string;
  description: string;
  medical_notes?: string;
  weight?: string;
  vaccinated?: boolean;
  spayed_neutered?: boolean;
  published?: boolean;
  created_at: string;
  updated_at: string;
}

export interface Page {
  id: number | null;
  tenant_id: number;
  slug: string;
  title: string;
  content_json: string;
  seo_title?: string;
  seo_description?: string;
  seo_keywords?: string;
  published?: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface Template {
  id: number;
  name: string;
  description: string;
  category: string;
  content_json: string;
  preview_image?: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface DesignSettings {
  id?: number;
  tenant_id: number;
  org_name: string;
  tagline: string;
  email: string;
  phone: string;
  addressLine1: string;
  addressLine2: string;
  template_name: string;
  heading_font_family: string;
  body_font_family: string;
  google_heading_font_link: string;
  google_body_font_link: string;
  primary_color: string;
  secondary_color: string;
  background_color: string;
  font_color: string;
  created_at?: string;
  updated_at?: string;
}

export interface SiteConfig {
  id?: number;
  tenant_id: number;
  site_name: string;
  site_url: string;
  logo_url: string;
  about_us: string;
  mission_statement: string;
  contact_info: {
    address: string;
    phone: string;
    email: string;
    hours: string;
  };
  ein_number: string;
  social_media: {
    facebook: string;
    instagram: string;
    twitter: string;
    linkedin: string;
  };
  integrations: {
    petfinder: {
      enabled: boolean;
      api_key: string;
      organization_id: string;
    };
    givebutter: {
      enabled: boolean;
      api_key: string;
      campaign_id: string;
    };
  };
  contact_form_content: string;
  donate_form_content: string;
  is_published: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface LiveSite {
  id?: number;
  tenant_id: number;
  snapshot_data: string; // JSON string of the complete site snapshot
  version: number;
  published_at: string;
  created_at?: string;
}

// ============================================================================
// Xano Client Configuration
// ============================================================================

const GROUPS = {
  PRIMARY: process.env.XANO_GROUP_PRIMARY || 'https://x8ki-letl-twmt.n7.xano.io/api:wPrzs4Mr',
  DOGS: process.env.XANO_GROUP_DOGS || 'https://x8ki-letl-twmt.n7.xano.io/api:Od874PbA',
  PAGES: process.env.XANO_GROUP_PAGES || 'https://x8ki-letl-twmt.n7.xano.io/api:mlssTgVM',
  SITE_CONFIG: process.env.XANO_GROUP_SITE_CONFIG || 'https://x8ki-letl-twmt.n7.xano.io/api:1vOYCkyt',
  LIVE_SITE: process.env.XANO_GROUP_LIVE_SITE || 'https://x8ki-letl-twmt.n7.xano.io/api:nS8IsiFR',
  TEMPLATES: process.env.XANO_GROUP_TEMPLATES || 'https://x8ki-letl-twmt.n7.xano.io/api:cz-ZpYmR',
  DESIGN_SETTINGS: process.env.XANO_GROUP_DESIGN_SETTINGS || 'https://x8ki-letl-twmt.n7.xano.io/api:0BQDG239',
};

const API_KEY = process.env.XANO_API_KEY || 'eyJhbGciOiJBMjU2S1ciLCJlbmMiOiJBMjU2Q0JDLUhTNTEyIiwiemlwIjoiREVGIn0.fe0dF32JhQP3JtvhR9-0bEKK1qTVPxQXfcbvrDUKLq68CrVwrSfaILXl151Mi2vO7Ys2X5h8-EQDXE0MioBuYi5kBWxa0xSf.369K2Frf1xgKnm1aVQH5mg.1g6hAlBjN5DSabtzYFBB-H5yo4mdnImvm3LOVIRJeutLapHtUcRQHwXGXnKNMSFyVxxowRk7g-8n7yrA78lxKvBtciUwpxkiOH6wI7a4EkepbGRaBPWFU2oyhIVqYQ0lgwlTLU1gTOwaoOHHUZsOj7ff2pvHBrbZRo-j3mAaVZU.VmkH_L1dY6B5UqcMQLLHjjK7A4l6ozLwq82PAFL7OWg';

type RequestOptions = {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  body?: any;
  orgId?: string | number;
  token?: string; // Allow passing token for client-side requests
};

export class XanoError extends Error {
  constructor(
    public group: string,
    public path: string,
    public status: number,
    public response?: any
  ) {
    super(`Xano ${group} ${path} ${status}: ${response?.message || 'Request failed'}`);
    this.name = 'XanoError';
  }
}

async function call<T = any>(
  group: keyof typeof GROUPS,
  path: string,
  opts: RequestOptions = {}
): Promise<T> {
  const baseUrl = GROUPS[group];
  if (!baseUrl || baseUrl === 'undefined') {
    throw new Error(`Xano group ${group} is not configured. Please check your environment variables.`);
  }

  const url = new URL(`${baseUrl}${path}`);
  if (opts.orgId) url.searchParams.set('orgId', String(opts.orgId));

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };

  // Use token from options first, then fall back to API_KEY
  const token = opts.token || API_KEY;
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  try {
    const res = await fetch(url.toString(), {
      method: opts.method ?? 'GET',
      headers,
      ...(opts.body ? { body: JSON.stringify(opts.body) } : {}),
      cache: 'no-store',
    });

    if (!res.ok) {
      let errorResponse;
      try {
        errorResponse = await res.json();
      } catch {
        errorResponse = await res.text();
      }
      throw new XanoError(group, path, res.status, errorResponse);
    }

    return res.json();
  } catch (error) {
    if (error instanceof XanoError) {
      throw error;
    }
    throw new XanoError(group, path, 0, { message: error instanceof Error ? error.message : 'Unknown error' });
  }
}

// ============================================================================
// Enhanced Xano Client with Typed Methods
// ============================================================================

export const Xano = {
  // ========================================
  // Authentication Methods
  // ========================================

  async login(email: string, password: string): Promise<AuthResponse> {
    return call<AuthResponse>('PRIMARY', '/auth/login', {
      method: 'POST',
      body: { email, password }
    });
  },

  async signup(
    email: string,
    password: string,
    firstName: string,
    lastName: string,
    organizationName: string
  ): Promise<AuthResponse> {
    return call<AuthResponse>('PRIMARY', '/auth/signup', {
      method: 'POST',
      body: {
        email,
        password,
        first_name: firstName,
        last_name: lastName,
        organization_name: organizationName
      }
    });
  },

  async getMe(token: string): Promise<User> {
    return call<User>('PRIMARY', '/auth/me', { token });
  },

  // ========================================
  // Animals/Dogs Management
  // ========================================

  async listAnimals(orgId?: string | number, token?: string): Promise<Animal[]> {
    return call<Animal[]>('DOGS', '/animals', { orgId, token });
  },

  async getAnimal(id: string | number, orgId?: string | number, token?: string): Promise<Animal> {
    return call<Animal>('DOGS', `/animals/${id}`, { orgId, token });
  },

  async createAnimal(data: Partial<Animal>, orgId?: string | number, token?: string): Promise<Animal> {
    return call<Animal>('DOGS', '/animals', {
      method: 'POST',
      body: data,
      orgId,
      token
    });
  },

  async updateAnimal(
    id: string | number,
    data: Partial<Animal>,
    orgId?: string | number,
    token?: string
  ): Promise<Animal> {
    return call<Animal>('DOGS', `/animals/${id}`, {
      method: 'PUT',
      body: data,
      orgId,
      token
    });
  },

  async deleteAnimal(id: string | number, orgId?: string | number, token?: string): Promise<void> {
    return call<void>('DOGS', `/animals/${id}`, {
      method: 'DELETE',
      orgId,
      token
    });
  },

  // ========================================
  // Pages Management
  // ========================================

  async listPages(_orgId?: string | number, _token?: string): Promise<Page[]> {
    // Temporarily return mock pages to prevent undefined URL errors
    return Promise.resolve([
      {
        id: 1,
        tenant_id: 1,
        slug: 'home',
        title: 'Home',
        content_json: JSON.stringify({
          elements: {
            'hero-title': { content: 'Welcome to Barkhaus' },
            'hero-subtitle': { content: 'Caring for pets. Building forever homes.' },
            'about-text': { content: 'We are dedicated to finding loving homes for pets in need.' }
          }
        }),
        published: true,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      },
      {
        id: 2,
        tenant_id: 1,
        slug: 'about',
        title: 'About Us',
        content_json: JSON.stringify({
          elements: {
            'about-title': { content: 'About Barkhaus' },
            'about-content': { content: 'Our mission is to rescue, rehabilitate, and rehome animals.' }
          }
        }),
        published: true,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      }
    ]);
  },

  async getPage(id: string | number, _orgId?: string | number, _token?: string): Promise<Page> {
    // Temporarily return mock page data to prevent undefined URL errors
    const mockPages = await this.listPages();
    const page = mockPages.find(p => p.id === Number(id) || p.slug === id);
    if (!page) {
      throw new Error(`Page with id ${id} not found`);
    }
    return Promise.resolve(page);
  },

  async getPageBySlug(slug: string, _orgId?: string | number, _token?: string): Promise<Page> {
    // Temporarily return mock page data to prevent undefined URL errors
    const mockPages = await this.listPages();
    const page = mockPages.find(p => p.slug === slug);
    if (!page) {
      throw new Error(`Page with slug ${slug} not found`);
    }
    return Promise.resolve(page);
  },

  async createPage(data: Partial<Page>, _orgId?: string | number, _token?: string): Promise<Page> {
    // Temporarily return mock created page to prevent undefined URL errors
    return Promise.resolve({
      id: Math.floor(Math.random() * 1000) + 100,
      tenant_id: 1,
      slug: data.slug || 'new-page',
      title: data.title || 'New Page',
      content_json: data.content_json || JSON.stringify({ elements: {} }),
      published: data.published || false,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    });
  },

  async updatePage(
    id: string | number,
    data: Partial<Page>,
    _orgId?: string | number,
    _token?: string
  ): Promise<Page> {
    // Temporarily return mock updated page to prevent undefined URL errors
    const existingPage = await this.getPage(id);
    return Promise.resolve({
      ...existingPage,
      ...data,
      updated_at: new Date().toISOString()
    });
  },

  async deletePage(id: string | number, orgId?: string | number, token?: string): Promise<void> {
    return call<void>('PAGES', `/pages/${id}`, {
      method: 'DELETE',
      orgId,
      token
    });
  },

  async savePage(data: Partial<Page>, orgId?: string | number, token?: string): Promise<Page> {
    if (data.id) {
      return this.updatePage(data.id, data, orgId, token);
    } else {
      return this.createPage(data, orgId, token);
    }
  },

  // ========================================
  // Templates Management
  // ========================================

  async getTemplates(orgId?: string | number, token?: string): Promise<Template[]> {
    return call<Template[]>('TEMPLATES', '/templates', { orgId, token });
  },

  async getTemplate(id: string | number, orgId?: string | number, token?: string): Promise<Template> {
    return call<Template>('TEMPLATES', `/templates/${id}`, { orgId, token });
  },

  async createTemplate(data: Partial<Template>, orgId?: string | number, token?: string): Promise<Template> {
    return call<Template>('TEMPLATES', '/templates', {
      method: 'POST',
      body: data,
      orgId,
      token
    });
  },

  async updateTemplate(
    id: string | number,
    data: Partial<Template>,
    orgId?: string | number,
    token?: string
  ): Promise<Template> {
    return call<Template>('TEMPLATES', `/templates/${id}`, {
      method: 'PUT',
      body: data,
      orgId,
      token
    });
  },

  async deleteTemplate(id: string | number, orgId?: string | number, token?: string): Promise<void> {
    return call<void>('TEMPLATES', `/templates/${id}`, {
      method: 'DELETE',
      orgId,
      token
    });
  },

  // ========================================
  // Design Settings Management
  // ========================================

  async getDesignSettings(_orgId?: string | number, _token?: string): Promise<DesignSettings> {
    // Temporarily return mock design settings to prevent undefined URL errors
    return Promise.resolve({
          id: 1,
          tenant_id: 1,
          org_name: 'Barkhaus',
          tagline: 'Caring for pets. Building forever homes.',
          email: 'hello@barkhaus.com',
          phone: '(555) 123-4567',
          addressLine1: '1234 Wagging Tail Rd',
          addressLine2: 'Barkville, BH 00000',
          template_name: 'default',
          heading_font_family: 'Poppins',
          body_font_family: 'Inter',
          google_heading_font_link: 'https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700&display=swap',
          google_body_font_link: 'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&display=swap',
          primary_color: '#16a34a',
          secondary_color: '#0f766e',
          background_color: '#ffffff',
          font_color: '#1f2937',
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        });
  },

  async saveDesignSettings(
    data: Partial<DesignSettings>,
    orgId?: string | number,
    token?: string
  ): Promise<DesignSettings> {
    return call<DesignSettings>('DESIGN_SETTINGS', '/design_settings', {
      method: 'PUT',
      body: data,
      orgId,
      token
    });
  },

  async createDesignSettings(
    data: Partial<DesignSettings>,
    orgId?: string | number,
    token?: string
  ): Promise<DesignSettings> {
    return call<DesignSettings>('DESIGN_SETTINGS', '/design_settings', {
      method: 'POST',
      body: data,
      orgId,
      token
    });
  },

  // ========================================
  // Site Configuration Management
  // ========================================

  async getSiteConfig(orgId?: string | number, _token?: string): Promise<SiteConfig> {
    // Temporarily return mock data to prevent undefined URL errors
    return Promise.resolve({
      id: 1,
      tenant_id: Number(orgId) || 1,
      site_name: 'Barkhaus',
      site_url: 'https://barkhaus.com',
      tagline: 'Caring for pets. Building forever homes.',
      about_us: 'We are dedicated to finding loving homes for pets in need.',
      mission_statement: 'To rescue, rehabilitate, and rehome animals while educating the community about responsible pet ownership.',
      logo_url: '',
      primary_color: '#16a34a',
      secondary_color: '#0f766e',
      font_body: 'Inter, ui-sans-serif, system-ui',
      font_heading: 'Poppins, ui-sans-serif, system-ui',
      address: {
        line1: '1234 Wagging Tail Rd',
        line2: 'Barkville, BH 00000',
        city: 'Barkville',
        state: 'BH',
        zip: '00000',
        country: 'US'
      },
      contact_info: {
        address: '1234 Wagging Tail Rd, Barkville, BH 00000',
        email: 'hello@barkhaus.com',
        phone: '(555) 123-4567',
        hours: 'Mon-Fri 9am-5pm'
      },
      contact: {
        email: 'hello@barkhaus.com',
        phone: '(555) 123-4567',
        hours: 'Mon-Fri 9am-5pm'
      },
      social: {
        facebook: '',
        instagram: '',
        twitter: '',
        linkedin: ''
      },
      integrations: {
        petfinder: {
          enabled: false,
          api_key: '',
          organization_id: ''
        },
        givebutter: {
          enabled: false,
          api_key: '',
          campaign_id: ''
        }
      },
      contact_form_content: '',
      donate_form_content: '',
      is_published: true,
      seo_settings: {
        meta_title: 'Barkhaus - Pet Rescue',
        meta_description: 'Find your perfect pet companion at Barkhaus',
        meta_keywords: 'pet rescue, animal adoption, dogs, cats'
      },
      ein_number: '12-3456789',
      social_media: {
        facebook: '',
        instagram: '',
        twitter: '',
        linkedin: ''
      }
    });
  },

  async saveSiteConfig(
    data: Partial<SiteConfig>,
    _orgId?: string | number,
    _token?: string
  ): Promise<SiteConfig> {
    // Temporarily return mock data to prevent undefined URL errors
    return Promise.resolve({
      id: data.id || 1,
      tenant_id: data.tenant_id || 1,
      site_name: data.site_name || 'Barkhaus',
      site_url: data.site_url || 'https://barkhaus.com',
      about_us: data.about_us || 'We are dedicated to finding loving homes for pets in need.',
      mission_statement: data.mission_statement || 'To rescue, rehabilitate, and rehome animals while educating the community about responsible pet ownership.',
      logo_url: data.logo_url || '',
      contact_info: data.contact_info || {
        address: '1234 Wagging Tail Rd, Barkville, BH 00000',
        email: 'hello@barkhaus.com',
        phone: '(555) 123-4567',
        hours: 'Mon-Fri 9am-5pm'
      },
      integrations: data.integrations || {
        petfinder: {
          enabled: false,
          api_key: '',
          organization_id: ''
        },
        givebutter: {
          enabled: false,
          api_key: '',
          campaign_id: ''
        }
      },
      contact_form_content: data.contact_form_content || '',
      donate_form_content: data.donate_form_content || '',
      is_published: data.is_published !== undefined ? data.is_published : true,
      ein_number: data.ein_number || '12-3456789',
      social_media: data.social_media || {
        facebook: '',
        instagram: '',
        twitter: '',
        linkedin: ''
      }
    });
  },

  async createSiteConfig(
    data: Partial<SiteConfig>,
    _orgId?: string | number,
    _token?: string
  ): Promise<SiteConfig> {
    // Temporarily return the same as saveSiteConfig
    return this.saveSiteConfig(data, _orgId, _token);
  },

  // ========================================
  // Live Site Management
  // ========================================

  async getLiveSite(_orgId?: string | number, _token?: string): Promise<LiveSite> {
    // Temporarily return mock data to prevent undefined URL errors
    return Promise.resolve({
      id: 1,
      tenant_id: 1,
      snapshot_data: JSON.stringify({
        site_name: 'Barkhaus',
        pages: [],
        design_settings: {
          primary_color: '#16a34a',
          secondary_color: '#0f766e',
          font_body: 'Inter, ui-sans-serif, system-ui',
          font_heading: 'Poppins, ui-sans-serif, system-ui'
        }
      }),
      version: 1,
      published_at: new Date().toISOString()
    });
  },

  async publishLiveSite(
    snapshot: Partial<LiveSite>,
    _orgId?: string | number,
    _token?: string
  ): Promise<LiveSite> {
    // Temporarily return the snapshot as-is to prevent undefined URL errors
    return Promise.resolve({
      id: snapshot.id || 1,
      tenant_id: snapshot.tenant_id || 1,
      snapshot_data: snapshot.snapshot_data || JSON.stringify({
        site_name: 'Barkhaus',
        pages: [],
        design_settings: {
          primary_color: '#16a34a',
          secondary_color: '#0f766e',
          font_body: 'Inter, ui-sans-serif, system-ui',
          font_heading: 'Poppins, ui-sans-serif, system-ui'
        }
      }),
      version: snapshot.version || 1,
      published_at: new Date().toISOString()
    });
  },

  async createLiveSiteSnapshot(
    data: Partial<LiveSite>,
    _orgId?: string | number,
    _token?: string
  ): Promise<LiveSite> {
    // Temporarily return mock data to prevent undefined URL errors
    return Promise.resolve({
      id: 1,
      tenant_id: data.tenant_id || 1,
      snapshot_data: data.snapshot_data || JSON.stringify({
        site_name: 'Barkhaus',
        pages: [],
        design_settings: {
          primary_color: '#16a34a',
          secondary_color: '#0f766e',
          font_body: 'Inter, ui-sans-serif, system-ui',
          font_heading: 'Poppins, ui-sans-serif, system-ui'
        }
      }),
      version: data.version || 1,
      published_at: new Date().toISOString()
    });
  },

  async getLiveSiteHistory(_orgId?: string | number, _token?: string): Promise<LiveSite[]> {
    // Temporarily return empty array to prevent undefined URL errors
    return Promise.resolve([]);
  },

  // ========================================
  // Utility Methods
  // ========================================

  /**
   * Test connection to all Xano groups
   */
  async testConnection(token?: string): Promise<Record<string, boolean>> {
    const results: Record<string, boolean> = {};

    for (const [groupName, groupUrl] of Object.entries(GROUPS)) {
      try {
        await fetch(groupUrl + '/health', {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            ...(token || API_KEY ? { Authorization: `Bearer ${token || API_KEY}` } : {}),
          },
        });
        results[groupName] = true;
      } catch {
        results[groupName] = false;
      }
    }

    return results;
  },

  /**
   * Get configuration for debugging
   */
  getConfig(): Record<string, string | boolean> {
    return {
      ...GROUPS,
      hasApiKey: Boolean(API_KEY),
    };
  },
};
