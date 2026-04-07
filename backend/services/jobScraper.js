import fetch from 'node-fetch';
import * as cheerio from 'cheerio';

/**
 * Scrapes job description text from a URL.
 * Handles common job boards with targeted selectors, falls back to generic extraction.
 */
export async function scrapeJobFromUrl(url) {
  console.log(`[JobScraper] Fetching URL: ${url}`);

  const response = await fetch(url, {
    headers: {
      'User-Agent':
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
      Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
      'Accept-Language': 'en-US,en;q=0.5',
    },
    timeout: 15000,
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch job URL (${response.status}): ${url}`);
  }

  const html = await response.text();
  const $ = cheerio.load(html);

  // Remove noise
  $('script, style, nav, header, footer, [role="navigation"], .cookie-banner, .ads').remove();

  let jobText = '';

  // LinkedIn
  if (url.includes('linkedin.com')) {
    jobText = $('.description__text').text()
      || $('.show-more-less-html__markup').text()
      || $('.job-description').text();
  }
  // Indeed
  else if (url.includes('indeed.com')) {
    jobText = $('#jobDescriptionText').text()
      || $('.jobsearch-jobDescriptionText').text();
  }
  // Greenhouse
  else if (url.includes('greenhouse.io')) {
    jobText = $('#content').text() || $('.job-post').text();
  }
  // Lever
  else if (url.includes('lever.co')) {
    jobText = $('.posting-description').text() || $('.section-wrapper').text();
  }
  // Workday
  else if (url.includes('myworkdayjobs.com') || url.includes('workday.com')) {
    jobText = $('[data-automation-id="jobPostingDescription"]').text()
      || $('.WJKO').text();
  }

  // Generic fallback: find largest text block in common content containers
  if (!jobText.trim()) {
    const candidates = ['main', 'article', '[role="main"]', '#content', '.content', '.job', '.posting'];
    for (const sel of candidates) {
      const text = $(sel).text().trim();
      if (text.length > jobText.length) jobText = text;
    }
  }

  // Last resort: body text
  if (!jobText.trim()) {
    jobText = $('body').text();
  }

  // Normalize whitespace
  jobText = jobText.replace(/\s+/g, ' ').trim();

  if (jobText.length < 100) {
    throw new Error('Could not extract meaningful job description from URL. Try pasting the job description text directly.');
  }

  console.log(`[JobScraper] Extracted ${jobText.length} chars of job text`);
  return jobText;
}

/**
 * Normalizes raw job text (removes excessive whitespace, trims length).
 */
export function normalizeJobText(text) {
  return text
    .replace(/\r\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .replace(/[ \t]+/g, ' ')
    .trim()
    .slice(0, 15000); // cap to avoid huge token usage
}
