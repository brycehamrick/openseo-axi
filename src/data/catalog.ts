import type { ParamSpec } from '../lib/args.js';

export interface SubcommandSpec {
  name: string;
  tool: string;
  description: string;
  params: readonly ParamSpec[];
  spendsCredits?: boolean;
  destructive?: boolean;
  confirmReason?: string;
}

export interface FamilySpec {
  name: string;
  description: string;
  subcommands: readonly SubcommandSpec[];
}

const PROJECT_ID_PARAM: ParamSpec = {
  name: 'projectId',
  flag: 'project-id',
  type: 'string',
  required: true,
  fromDefaultProject: true,
  description: 'OpenSEO project ID (defaults to OPENSEO_PROJECT_ID).',
};

const MARKET_PARAMS: readonly ParamSpec[] = [
  { name: 'locationCode', flag: 'location-code', type: 'integer', description: 'DataForSEO location code (defaults to project market).' },
  { name: 'languageCode', flag: 'language-code', type: 'string', description: 'Language code, e.g. en (defaults to project market).' },
];

export const COMMAND_FAMILIES: readonly FamilySpec[] = [
  {
    name: 'projects',
    description: 'Manage OpenSEO projects, website setup, and shared project context.',
    subcommands: [
      {
        name: 'list',
        tool: 'list_projects',
        description: 'List projects (free).',
        params: [
          { name: 'domain', flag: 'domain', type: 'string', description: 'Optional domain filter (e.g. example.com).' },
        ],
      },
      {
        name: 'create',
        tool: 'create_project',
        description: 'Create a new project (free).',
        params: [
          { name: 'name', flag: 'name', type: 'string', required: true, description: 'Project name.' },
          { name: 'domain', flag: 'domain', type: 'string', description: 'Primary website domain.' },
          ...MARKET_PARAMS,
        ],
      },
      {
        name: 'archive',
        tool: 'archive_project',
        description: 'Archive a project (destructive; requires --confirm).',
        destructive: true,
        confirmReason: 'archiving hides the project from active lists',
        params: [PROJECT_ID_PARAM],
      },
      {
        name: 'research-website',
        tool: 'research_project_website',
        description: 'Research a project website for setup (uses credits; requires --confirm).',
        spendsCredits: true,
        confirmReason: 'website research uses OpenSEO credits',
        params: [
          PROJECT_ID_PARAM,
          { name: 'url', flag: 'url', type: 'string', description: 'Website URL to inspect.' },
        ],
      },
      {
        name: 'save-website-setup',
        tool: 'save_project_website_setup',
        description: 'Save website setup metadata to a project (free).',
        params: [PROJECT_ID_PARAM],
      },
      {
        name: 'context-get',
        tool: 'get_project_context',
        description: 'Read shared project context, integrations status, and latest reports (free).',
        params: [PROJECT_ID_PARAM],
      },
      {
        name: 'context-update',
        tool: 'update_project_context',
        description: 'Update shared project context (free; requires --confirm).',
        destructive: true,
        confirmReason: 'updating project context modifies shared workspace memory',
        params: [PROJECT_ID_PARAM],
      },
    ],
  },
  {
    name: 'keywords',
    description: 'Research keyword opportunities, check metrics, and manage saved keywords.',
    subcommands: [
      {
        name: 'saved',
        tool: 'list_saved_keywords',
        description: 'List saved keywords for a project (free).',
        params: [PROJECT_ID_PARAM],
      },
      {
        name: 'save',
        tool: 'save_keywords',
        description: 'Save keywords to a project (free).',
        params: [
          PROJECT_ID_PARAM,
          { name: 'keywords', flag: 'keywords', type: 'array', required: true, description: 'Comma-separated keywords or JSON array.' },
          { name: 'tags', flag: 'tags', type: 'array', description: 'Optional tags.' },
        ],
      },
      {
        name: 'remove',
        tool: 'remove_saved_keywords',
        description: 'Remove saved keywords (destructive; requires --confirm).',
        destructive: true,
        confirmReason: 'removes saved keywords from the project',
        params: [
          PROJECT_ID_PARAM,
          { name: 'keywords', flag: 'keywords', type: 'array', description: 'Keywords to remove.' },
          { name: 'ids', flag: 'ids', type: 'array', description: 'Saved keyword IDs to remove.' },
        ],
      },
      {
        name: 'suggestions',
        tool: 'get_suggested_keywords',
        description: 'Get suggested seed keywords (free or low-cost via --params).',
        params: [PROJECT_ID_PARAM],
      },
      {
        name: 'research',
        tool: 'research_keywords',
        description: 'Research related keywords for 1-5 seeds (spends credits; requires --confirm).',
        spendsCredits: true,
        confirmReason: 'research_keywords spends ~54-110 credits per seed (double with clickstream)',
        params: [
          PROJECT_ID_PARAM,
          { name: 'seeds', flag: 'seeds', type: 'array', required: true, description: 'JSON array of seed objects: [{"seed":"example"}].' },
          { name: 'resultLimit', flag: 'result-limit', type: 'integer', enum: [150, 300, 500], description: 'Max keywords per seed (150, 300, 500).' },
          { name: 'includeClickstreamData', flag: 'clickstream', type: 'boolean', description: 'Refine volumes with clickstream (2x cost).' },
          { name: 'groupKeywords', flag: 'group-keywords', type: 'boolean', description: 'Include close keyword variants.' },
        ],
      },
      {
        name: 'metrics',
        tool: 'get_keyword_metrics',
        description: 'Hydrate keywords with volume, KD, CPC, intent, and trends (spends credits; requires --confirm).',
        spendsCredits: true,
        confirmReason: 'get_keyword_metrics spends credits per batch',
        params: [
          PROJECT_ID_PARAM,
          { name: 'keywords', flag: 'keywords', type: 'array', required: true, description: 'Comma-separated keywords or JSON array.' },
          ...MARKET_PARAMS,
        ],
      },
    ],
  },
  {
    name: 'domain',
    description: 'Domain organic footprint, ranked keywords, and SERP competitors.',
    subcommands: [
      {
        name: 'overview',
        tool: 'get_domain_overview',
        description: 'Summarize a domain organic footprint (spends credits; requires --confirm).',
        spendsCredits: true,
        confirmReason: 'get_domain_overview spends credits',
        params: [
          PROJECT_ID_PARAM,
          { name: 'domain', flag: 'domain', type: 'string', required: true, description: 'Target domain.' },
          ...MARKET_PARAMS,
        ],
      },
      {
        name: 'keyword-suggestions',
        tool: 'get_domain_keyword_suggestions',
        description: 'Find keyword suggestions for a domain (spends credits; requires --confirm).',
        spendsCredits: true,
        confirmReason: 'get_domain_keyword_suggestions spends credits',
        params: [
          PROJECT_ID_PARAM,
          { name: 'domain', flag: 'domain', type: 'string', required: true, description: 'Target domain.' },
          ...MARKET_PARAMS,
        ],
      },
      {
        name: 'ranked-keywords',
        tool: 'get_ranked_keywords',
        description: 'Find keywords a domain or page ranks for (spends credits; requires --confirm).',
        spendsCredits: true,
        confirmReason: 'get_ranked_keywords spends credits',
        params: [
          PROJECT_ID_PARAM,
          { name: 'target', flag: 'target', type: 'string', required: true, description: 'Domain or URL.' },
          { name: 'limit', flag: 'limit', type: 'integer', description: 'Max rows to return.' },
          ...MARKET_PARAMS,
        ],
      },
      {
        name: 'serp-competitors',
        tool: 'find_serp_competitors',
        description: 'Compare SERP competitors across keywords (spends credits; requires --confirm).',
        spendsCredits: true,
        confirmReason: 'find_serp_competitors spends credits',
        params: [
          PROJECT_ID_PARAM,
          { name: 'keywords', flag: 'keywords', type: 'array', required: true, description: 'Comma-separated keywords or JSON array.' },
          ...MARKET_PARAMS,
        ],
      },
    ],
  },
  {
    name: 'backlinks',
    description: 'Backlink and referring-domain overview and profile data.',
    subcommands: [
      {
        name: 'overview',
        tool: 'get_backlinks_overview',
        description: 'Backlink overview metrics (spends credits; requires --confirm).',
        spendsCredits: true,
        confirmReason: 'get_backlinks_overview spends credits',
        params: [
          PROJECT_ID_PARAM,
          { name: 'target', flag: 'target', type: 'string', required: true, description: 'Domain or URL.' },
        ],
      },
      {
        name: 'profile',
        tool: 'get_backlinks_profile',
        description: 'Detailed backlink profile (spends credits; requires --confirm).',
        spendsCredits: true,
        confirmReason: 'get_backlinks_profile spends credits',
        params: [
          PROJECT_ID_PARAM,
          { name: 'target', flag: 'target', type: 'string', required: true, description: 'Domain or URL.' },
          { name: 'limit', flag: 'limit', type: 'integer', description: 'Max rows to return.' },
        ],
      },
    ],
  },
  {
    name: 'serp',
    description: 'Live Google SERP results, location lookup, and Google Jobs.',
    subcommands: [
      {
        name: 'results',
        tool: 'get_serp_results',
        description: 'Fetch live Google organic SERP results (spends credits; requires --confirm).',
        spendsCredits: true,
        confirmReason: 'get_serp_results spends credits per keyword',
        params: [
          PROJECT_ID_PARAM,
          { name: 'keyword', flag: 'keyword', type: 'string', required: true, description: 'Search query.' },
          ...MARKET_PARAMS,
        ],
      },
      {
        name: 'locations',
        tool: 'search_serp_locations',
        description: 'Search valid SERP location names (free).',
        params: [
          { name: 'query', flag: 'query', type: 'string', required: true, description: 'City, county, or region name.' },
          { name: 'locationCode', flag: 'location-code', type: 'integer', description: 'Optional country code.' },
        ],
      },
      {
        name: 'jobs',
        tool: 'search_google_jobs',
        description: 'Search Google Jobs listings (spends credits; requires --confirm).',
        spendsCredits: true,
        confirmReason: 'search_google_jobs spends credits',
        params: [
          PROJECT_ID_PARAM,
          { name: 'keyword', flag: 'keyword', type: 'string', required: true, description: 'Job search query.' },
          ...MARKET_PARAMS,
        ],
      },
    ],
  },
  {
    name: 'web',
    description: 'Web search, scraping, mapping, crawling, company & people research.',
    subcommands: [
      {
        name: 'search',
        tool: 'search_web',
        description: 'Search the live web (spends credits; requires --confirm).',
        spendsCredits: true,
        confirmReason: 'search_web spends credits',
        params: [
          { name: 'query', flag: 'query', type: 'string', required: true, description: 'Search query.' },
          { name: 'limit', flag: 'limit', type: 'integer', description: 'Max results.' },
        ],
      },
      {
        name: 'scrape',
        tool: 'scrape_page',
        description: 'Scrape a single webpage (spends credits; requires --confirm).',
        spendsCredits: true,
        confirmReason: 'scrape_page spends credits',
        params: [
          { name: 'url', flag: 'url', type: 'string', required: true, description: 'Page URL.' },
        ],
      },
      {
        name: 'map',
        tool: 'map_website',
        description: 'Map URLs on a website (spends credits; requires --confirm).',
        spendsCredits: true,
        confirmReason: 'map_website spends credits',
        params: [
          { name: 'url', flag: 'url', type: 'string', required: true, description: 'Website URL.' },
        ],
      },
      {
        name: 'crawl',
        tool: 'crawl_website',
        description: 'Crawl multiple pages on a website (spends credits; requires --confirm).',
        spendsCredits: true,
        confirmReason: 'crawl_website spends credits',
        params: [
          { name: 'url', flag: 'url', type: 'string', required: true, description: 'Starting URL.' },
          { name: 'limit', flag: 'limit', type: 'integer', description: 'Max pages to crawl.' },
        ],
      },
      {
        name: 'research',
        tool: 'research_web',
        description: 'Deep web research query (spends credits; requires --confirm).',
        spendsCredits: true,
        confirmReason: 'research_web spends credits',
        params: [
          { name: 'query', flag: 'query', type: 'string', required: true, description: 'Research prompt.' },
        ],
      },
      {
        name: 'news',
        tool: 'search_news',
        description: 'Search news articles (spends credits; requires --confirm).',
        spendsCredits: true,
        confirmReason: 'search_news spends credits',
        params: [
          { name: 'query', flag: 'query', type: 'string', required: true, description: 'News query.' },
        ],
      },
      {
        name: 'brand',
        tool: 'get_brand_profile',
        description: 'Fetch a brand profile (spends credits; requires --confirm).',
        spendsCredits: true,
        confirmReason: 'get_brand_profile spends credits',
        params: [
          { name: 'domain', flag: 'domain', type: 'string', required: true, description: 'Brand domain.' },
        ],
      },
      {
        name: 'styleguide',
        tool: 'get_website_styleguide',
        description: 'Extract a website visual styleguide (spends credits; requires --confirm).',
        spendsCredits: true,
        confirmReason: 'get_website_styleguide spends credits',
        params: [
          { name: 'url', flag: 'url', type: 'string', required: true, description: 'Website URL.' },
        ],
      },
      {
        name: 'companies',
        tool: 'search_companies',
        description: 'Search companies (spends credits; requires --confirm).',
        spendsCredits: true,
        confirmReason: 'search_companies spends credits',
        params: [
          { name: 'query', flag: 'query', type: 'string', required: true, description: 'Company search query.' },
        ],
      },
      {
        name: 'people',
        tool: 'search_people',
        description: 'Search people profiles (spends credits; requires --confirm).',
        spendsCredits: true,
        confirmReason: 'search_people spends credits',
        params: [
          { name: 'query', flag: 'query', type: 'string', required: true, description: 'People search query.' },
        ],
      },
      {
        name: 'enrich-person',
        tool: 'enrich_person',
        description: 'Enrich a person profile (spends credits; requires --confirm).',
        spendsCredits: true,
        confirmReason: 'enrich_person spends credits',
        params: [
          { name: 'query', flag: 'query', type: 'string', description: 'Lookup query or pass --params.' },
        ],
      },
    ],
  },
  {
    name: 'ai-visibility',
    description: 'AI prompt research, visibility trackers, cost estimates, runs, and exports.',
    subcommands: [
      {
        name: 'tracker',
        tool: 'get_ai_visibility_tracker',
        description: 'Get AI visibility tracker config and status (free).',
        params: [PROJECT_ID_PARAM],
      },
      {
        name: 'explore-prompt',
        tool: 'explore_prompt',
        description: 'Explore a prompt in ChatGPT/AI models (spends credits when uncached; requires --confirm).',
        spendsCredits: true,
        confirmReason: 'explore_prompt spends credits for uncached AI answers',
        params: [
          PROJECT_ID_PARAM,
          { name: 'prompt', flag: 'prompt', type: 'string', required: true, description: 'Prompt text to explore.' },
        ],
      },
      {
        name: 'generate-prompts',
        tool: 'generate_ai_visibility_prompts',
        description: 'Generate AI visibility prompt ideas (spends credits; requires --confirm).',
        spendsCredits: true,
        confirmReason: 'generate_ai_visibility_prompts spends credits',
        params: [PROJECT_ID_PARAM],
      },
      {
        name: 'research-prompts',
        tool: 'research_ai_visibility_prompts',
        description: 'Research questions about a keyword in AI answers (spends credits; requires --confirm).',
        spendsCredits: true,
        confirmReason: 'research_ai_visibility_prompts spends credits',
        params: [PROJECT_ID_PARAM],
      },
      {
        name: 'complete-setup',
        tool: 'complete_ai_research_setup',
        description: 'Complete AI research setup for a project (free).',
        params: [PROJECT_ID_PARAM],
      },
      {
        name: 'update-keywords',
        tool: 'update_ai_research_keywords',
        description: 'Add/remove keywords on Prompt Research (free).',
        params: [PROJECT_ID_PARAM],
      },
      {
        name: 'save-tracker',
        tool: 'save_ai_visibility_tracker',
        description: 'Save AI visibility tracker configuration (free).',
        params: [PROJECT_ID_PARAM],
      },
      {
        name: 'estimate-cost',
        tool: 'estimate_ai_visibility_cost',
        description: 'Estimate credit cost for an AI visibility check (free).',
        params: [PROJECT_ID_PARAM],
      },
      {
        name: 'schedule',
        tool: 'set_ai_visibility_schedule',
        description: 'Set or pause recurring AI visibility schedule (spends credits on schedule; requires --confirm).',
        spendsCredits: true,
        confirmReason: 'a recurring schedule spends credits on every check',
        params: [PROJECT_ID_PARAM],
      },
      {
        name: 'run',
        tool: 'run_ai_visibility_check',
        description: 'Start an AI visibility check now (spends credits; requires --confirm).',
        spendsCredits: true,
        confirmReason: 'run_ai_visibility_check spends credits; run estimate-cost first',
        params: [PROJECT_ID_PARAM],
      },
      {
        name: 'run-status',
        tool: 'get_ai_visibility_run',
        description: 'Check status of an AI visibility run (free).',
        params: [
          PROJECT_ID_PARAM,
          { name: 'runId', flag: 'run-id', type: 'string', description: 'Run ID.' },
        ],
      },
      {
        name: 'results',
        tool: 'get_ai_visibility_results',
        description: 'Read saved AI visibility results (free).',
        params: [PROJECT_ID_PARAM],
      },
      {
        name: 'answer',
        tool: 'get_ai_visibility_answer',
        description: 'Read a saved AI visibility answer (free).',
        params: [PROJECT_ID_PARAM],
      },
      {
        name: 'sources',
        tool: 'get_ai_visibility_sources',
        description: 'Read cited sources from saved AI answers (free).',
        params: [PROJECT_ID_PARAM],
      },
      {
        name: 'trend',
        tool: 'get_ai_visibility_trend',
        description: 'Read AI visibility trend over time (free).',
        params: [PROJECT_ID_PARAM],
      },
      {
        name: 'export',
        tool: 'export_ai_visibility_data',
        description: 'Export saved AI visibility data (free).',
        params: [PROJECT_ID_PARAM],
      },
    ],
  },
  {
    name: 'rank-tracking',
    description: 'Create, estimate, run, schedule, and read organic rank trackers.',
    subcommands: [
      {
        name: 'create',
        tool: 'create_rank_tracker',
        description: 'Create a rank tracker (free until run).',
        params: [PROJECT_ID_PARAM],
      },
      {
        name: 'get',
        tool: 'get_rank_tracker',
        description: 'Get rank tracker status and latest positions (free).',
        params: [
          PROJECT_ID_PARAM,
          { name: 'trackerId', flag: 'tracker-id', type: 'string', description: 'Rank tracker ID.' },
        ],
      },
      {
        name: 'history',
        tool: 'get_rank_history',
        description: 'Read historical ranking positions (free).',
        params: [
          PROJECT_ID_PARAM,
          { name: 'trackerId', flag: 'tracker-id', type: 'string', description: 'Rank tracker ID.' },
        ],
      },
      {
        name: 'add-keywords',
        tool: 'add_rank_tracking_keywords',
        description: 'Add keywords to a rank tracker (free).',
        params: [
          PROJECT_ID_PARAM,
          { name: 'trackerId', flag: 'tracker-id', type: 'string', required: true, description: 'Rank tracker ID.' },
          { name: 'keywords', flag: 'keywords', type: 'array', required: true, description: 'Comma-separated keywords or JSON array.' },
        ],
      },
      {
        name: 'remove-keywords',
        tool: 'remove_rank_tracking_keywords',
        description: 'Remove keywords from a rank tracker (destructive; requires --confirm).',
        destructive: true,
        confirmReason: 'removes keywords from the rank tracker',
        params: [
          PROJECT_ID_PARAM,
          { name: 'trackerId', flag: 'tracker-id', type: 'string', required: true, description: 'Rank tracker ID.' },
          { name: 'keywords', flag: 'keywords', type: 'array', required: true, description: 'Comma-separated keywords or JSON array.' },
        ],
      },
      {
        name: 'pin-keywords',
        tool: 'pin_rank_tracking_keywords',
        description: 'Pin or unpin keywords in a rank tracker (free).',
        params: [
          PROJECT_ID_PARAM,
          { name: 'trackerId', flag: 'tracker-id', type: 'string', required: true, description: 'Rank tracker ID.' },
        ],
      },
      {
        name: 'estimate-cost',
        tool: 'estimate_rank_tracker_cost',
        description: 'Estimate credit cost for a rank tracker check (free).',
        params: [
          PROJECT_ID_PARAM,
          { name: 'trackerId', flag: 'tracker-id', type: 'string', required: true, description: 'Rank tracker ID.' },
        ],
      },
      {
        name: 'run',
        tool: 'run_rank_tracker',
        description: 'Start a rank check now (spends credits; requires --confirm and --max-cost-credits).',
        spendsCredits: true,
        confirmReason: 'run_rank_tracker spends credits; run estimate-cost first',
        params: [
          PROJECT_ID_PARAM,
          { name: 'trackerId', flag: 'tracker-id', type: 'string', required: true, description: 'Rank tracker ID.' },
          { name: 'maxCostCredits', flag: 'max-cost-credits', type: 'integer', required: true, description: 'Approved credit ceiling from estimate-cost.' },
        ],
      },
      {
        name: 'schedule',
        tool: 'set_rank_tracker_schedule',
        description: 'Set rank tracker schedule (spends credits on schedule; requires --confirm).',
        spendsCredits: true,
        confirmReason: 'a daily/weekly/monthly schedule spends credits on every run',
        params: [
          PROJECT_ID_PARAM,
          { name: 'trackerId', flag: 'tracker-id', type: 'string', required: true, description: 'Rank tracker ID.' },
        ],
      },
      {
        name: 'archive',
        tool: 'archive_rank_tracker',
        description: 'Archive a rank tracker (destructive; requires --confirm).',
        destructive: true,
        confirmReason: 'archives the rank tracker',
        params: [
          PROJECT_ID_PARAM,
          { name: 'trackerId', flag: 'tracker-id', type: 'string', required: true, description: 'Rank tracker ID.' },
        ],
      },
    ],
  },
  {
    name: 'local-seo',
    description: 'Local business search, Maps SERPs, GBP audits, reviews, and rank grids.',
    subcommands: [
      {
        name: 'search',
        tool: 'search_local_businesses',
        description: 'Search local businesses near coordinates (spends credits; requires --confirm).',
        spendsCredits: true,
        confirmReason: 'search_local_businesses spends credits',
        params: [PROJECT_ID_PARAM],
      },
      {
        name: 'serp',
        tool: 'get_local_serp_results',
        description: 'Fetch a Maps or Local Finder SERP (spends credits; requires --confirm).',
        spendsCredits: true,
        confirmReason: 'get_local_serp_results spends credits',
        params: [PROJECT_ID_PARAM],
      },
      {
        name: 'questions',
        tool: 'get_google_business_questions',
        description: 'Read Google Business Q&A (spends credits; requires --confirm).',
        spendsCredits: true,
        confirmReason: 'get_google_business_questions spends credits',
        params: [PROJECT_ID_PARAM],
      },
      {
        name: 'profile',
        tool: 'get_business_profile',
        description: 'Audit a Google Business Profile (spends credits; requires --confirm).',
        spendsCredits: true,
        confirmReason: 'get_business_profile spends credits',
        params: [PROJECT_ID_PARAM],
      },
      {
        name: 'reviews',
        tool: 'get_business_reviews',
        description: 'Collect Google Business reviews (spends credits; requires --confirm).',
        spendsCredits: true,
        confirmReason: 'get_business_reviews spends credits',
        params: [PROJECT_ID_PARAM],
      },
      {
        name: 'updates',
        tool: 'get_business_updates',
        description: 'Fetch Google Business posts/updates (spends credits; requires --confirm).',
        spendsCredits: true,
        confirmReason: 'get_business_updates spends credits',
        params: [PROJECT_ID_PARAM],
      },
      {
        name: 'categories',
        tool: 'list_business_categories',
        description: 'Look up valid Google Business category slugs (free).',
        params: [
          { name: 'query', flag: 'query', type: 'string', description: 'Optional filter text.' },
        ],
      },
      {
        name: 'grid',
        tool: 'get_local_rank_grid',
        description: 'Check Google Maps rank across a grid (spends credits; requires --confirm).',
        spendsCredits: true,
        confirmReason: 'get_local_rank_grid spends credits per grid point',
        params: [PROJECT_ID_PARAM],
      },
      {
        name: 'tracker',
        tool: 'get_local_rank_tracker',
        description: 'Read saved local rank tracker results (free).',
        params: [PROJECT_ID_PARAM],
      },
    ],
  },
  {
    name: 'gsc',
    description: 'Google Search Console sites, performance, URL inspection, and IndexNow.',
    subcommands: [
      {
        name: 'sites',
        tool: 'list_search_console_sites',
        description: 'List connected Search Console sites (free).',
        params: [],
      },
      {
        name: 'set-site',
        tool: 'set_search_console_site',
        description: 'Bind a Search Console site to a project (free).',
        params: [
          PROJECT_ID_PARAM,
          { name: 'siteUrl', flag: 'site-url', type: 'string', required: true, description: 'Search Console property URL.' },
        ],
      },
      {
        name: 'performance',
        tool: 'get_search_console_performance',
        description: 'Read clicks, impressions, CTR, and position (free).',
        params: [PROJECT_ID_PARAM],
      },
      {
        name: 'inspect-urls',
        tool: 'inspect_urls',
        description: 'Inspect index status, crawl, and canonical for up to 10 URLs (free).',
        params: [
          PROJECT_ID_PARAM,
          { name: 'urls', flag: 'urls', type: 'array', required: true, description: 'Comma-separated URLs or JSON array (max 10).' },
        ],
      },
      {
        name: 'indexnow-submit',
        tool: 'submit_indexnow_urls',
        description: 'Submit URLs to IndexNow search engines (free; requires --confirm).',
        destructive: true,
        confirmReason: 'notifies external search engines (Bing/IndexNow) of URL updates',
        params: [
          PROJECT_ID_PARAM,
          { name: 'urls', flag: 'urls', type: 'array', required: true, description: 'Comma-separated URLs or JSON array.' },
        ],
      },
    ],
  },
  {
    name: 'analytics',
    description: 'Google Analytics / PostHog properties, organic traffic, and opportunities (free).',
    subcommands: [
      { name: 'properties', tool: 'list_google_analytics_properties', description: 'List accessible GA4 properties (free).', params: [] },
      {
        name: 'set-property',
        tool: 'set_google_analytics_property',
        description: 'Bind a GA4 property to a project (free).',
        params: [
          PROJECT_ID_PARAM,
          { name: 'propertyId', flag: 'property-id', type: 'string', required: true, description: 'GA4 property ID.' },
        ],
      },
      { name: 'overview', tool: 'get_analytics_organic_overview', description: 'Organic overview metrics (free).', params: [PROJECT_ID_PARAM] },
      { name: 'landing-pages', tool: 'get_analytics_organic_landing_pages', description: 'Organic landing pages report (free).', params: [PROJECT_ID_PARAM] },
      { name: 'page-performance', tool: 'get_google_analytics_page_performance', description: 'GA4 page performance report (free).', params: [PROJECT_ID_PARAM] },
      { name: 'conversions', tool: 'get_analytics_conversions', description: 'Organic conversions / key events (free).', params: [PROJECT_ID_PARAM] },
      { name: 'opportunities', tool: 'get_search_opportunities', description: 'Pages ranking 4-20 matched with analytics (free).', params: [PROJECT_ID_PARAM] },
      { name: 'acquisition', tool: 'get_analytics_traffic_acquisition', description: 'Traffic acquisition breakdown (free).', params: [PROJECT_ID_PARAM] },
      { name: 'measurement-health', tool: 'get_google_analytics_measurement_health', description: 'GA4 measurement health check (free).', params: [PROJECT_ID_PARAM] },
      { name: 'ecommerce', tool: 'get_google_analytics_ecommerce_performance', description: 'GA4 ecommerce performance (free).', params: [PROJECT_ID_PARAM] },
      { name: 'site-search', tool: 'get_google_analytics_site_search', description: 'GA4 internal site search terms (free).', params: [PROJECT_ID_PARAM] },
      { name: 'audience', tool: 'get_google_analytics_audience_breakdown', description: 'GA4 audience breakdown (free).', params: [PROJECT_ID_PARAM] },
    ],
  },
  {
    name: 'audit',
    description: 'Run and inspect technical site audits, issues, pages, and Lighthouse.',
    subcommands: [
      {
        name: 'run',
        tool: 'run_site_audit',
        description: 'Start a site audit (may spend credits for rendering/Lighthouse; requires --confirm).',
        spendsCredits: true,
        confirmReason: 'run_site_audit may consume credits (rendering/Lighthouse)',
        params: [PROJECT_ID_PARAM],
      },
      { name: 'list', tool: 'list_site_audits', description: 'List site audits for a project (free).', params: [PROJECT_ID_PARAM] },
      {
        name: 'delete',
        tool: 'delete_site_audit',
        description: 'Delete a site audit (destructive; requires --confirm).',
        destructive: true,
        confirmReason: 'permanently deletes the site audit and its results',
        params: [
          PROJECT_ID_PARAM,
          { name: 'auditId', flag: 'audit-id', type: 'string', required: true, description: 'Audit ID.' },
        ],
      },
      {
        name: 'status',
        tool: 'get_audit_status',
        description: 'Check audit progress and summary (free).',
        params: [
          PROJECT_ID_PARAM,
          { name: 'auditId', flag: 'audit-id', type: 'string', description: 'Optional audit ID.' },
        ],
      },
      {
        name: 'issues',
        tool: 'get_audit_issues',
        description: 'Read audit issues (free).',
        params: [
          PROJECT_ID_PARAM,
          { name: 'auditId', flag: 'audit-id', type: 'string', description: 'Optional audit ID.' },
        ],
      },
      {
        name: 'pages',
        tool: 'get_audit_pages',
        description: 'Read crawled audit pages (free).',
        params: [
          PROJECT_ID_PARAM,
          { name: 'auditId', flag: 'audit-id', type: 'string', description: 'Optional audit ID.' },
        ],
      },
      {
        name: 'lighthouse',
        tool: 'get_audit_lighthouse',
        description: 'Read Lighthouse results from an audit (free).',
        params: [
          PROJECT_ID_PARAM,
          { name: 'auditId', flag: 'audit-id', type: 'string', description: 'Optional audit ID.' },
        ],
      },
    ],
  },
  {
    name: 'reports',
    description: 'Save, read, share, delete HTML reports and manage report templates (free).',
    subcommands: [
      { name: 'format', tool: 'get_report_format', description: 'Get current HTML report format guide (free).', params: [] },
      { name: 'list', tool: 'list_reports', description: 'List saved reports (free).', params: [PROJECT_ID_PARAM] },
      {
        name: 'get',
        tool: 'get_report',
        description: 'Get a saved report by ID (free).',
        params: [
          PROJECT_ID_PARAM,
          { name: 'reportId', flag: 'report-id', type: 'string', required: true, description: 'Report ID.' },
        ],
      },
      { name: 'save', tool: 'save_report', description: 'Save an HTML report to a project (free; pass --params).', params: [PROJECT_ID_PARAM] },
      {
        name: 'sharing',
        tool: 'set_report_sharing',
        description: 'Publish or revoke a public report link (requires --confirm).',
        destructive: true,
        confirmReason: 'changes public visibility of the report',
        params: [
          PROJECT_ID_PARAM,
          { name: 'reportId', flag: 'report-id', type: 'string', required: true, description: 'Report ID.' },
          { name: 'public', flag: 'public', type: 'boolean', required: true, description: 'true to publish, false to revoke.' },
        ],
      },
      {
        name: 'delete',
        tool: 'delete_report',
        description: 'Delete a saved report (destructive; requires --confirm).',
        destructive: true,
        confirmReason: 'permanently deletes the report',
        params: [
          PROJECT_ID_PARAM,
          { name: 'reportId', flag: 'report-id', type: 'string', required: true, description: 'Report ID.' },
        ],
      },
      { name: 'templates', tool: 'list_report_templates', description: 'List report templates (free).', params: [PROJECT_ID_PARAM] },
      { name: 'template-save', tool: 'save_report_template', description: 'Save a report template (free; pass --params).', params: [PROJECT_ID_PARAM] },
      {
        name: 'template-delete',
        tool: 'delete_report_template',
        description: 'Delete a report template (destructive; requires --confirm).',
        destructive: true,
        confirmReason: 'permanently deletes the report template',
        params: [
          PROJECT_ID_PARAM,
          { name: 'templateId', flag: 'template-id', type: 'string', required: true, description: 'Template ID.' },
        ],
      },
    ],
  },
];

export const FAMILY_MAP = new Map<string, FamilySpec>(
  COMMAND_FAMILIES.map((f) => [f.name, f]),
);
