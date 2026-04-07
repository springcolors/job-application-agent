import { Router } from 'express';
import upload from '../middleware/upload.js';
import { scrapeJobFromUrl, normalizeJobText } from '../services/jobScraper.js';
import { parseResumePdf } from '../services/resumeParser.js';
import { analyzeApplication } from '../services/claudeService.js';

const router = Router();

/**
 * POST /api/analyze
 * Body (multipart/form-data):
 *   - resumeFile: PDF file (required)
 *   - jobUrl: string (required if no jobText)
 *   - jobText: string (required if no jobUrl)
 *   - jobTitle: string (optional, improves output)
 *   - company: string (optional, improves output)
 */
router.post('/analyze', upload.single('resumeFile'), async (req, res, next) => {
  try {
    const { jobUrl, jobText, jobTitle, company } = req.body;
    const resumeFile = req.file;

    // Validate inputs
    if (!resumeFile) {
      return res.status(400).json({ error: 'Resume PDF is required (field: resumeFile)' });
    }
    if (!jobUrl && !jobText) {
      return res.status(400).json({ error: 'Either jobUrl or jobText is required' });
    }

    // Step 1: Get job description
    let rawJobText;
    if (jobUrl) {
      console.log('[Analyze] Scraping job URL...');
      rawJobText = await scrapeJobFromUrl(jobUrl);
    } else {
      rawJobText = jobText;
    }
    const normalizedJob = normalizeJobText(rawJobText);

    // Step 2: Parse resume
    console.log('[Analyze] Parsing resume PDF...');
    const { text: resumeText, pages } = await parseResumePdf(resumeFile.buffer);

    console.log(`[Analyze] Ready — job text: ${normalizedJob.length} chars, resume: ${resumeText.length} chars (${pages} page(s))`);

    // Step 3: Run Claude analysis
    console.log('[Analyze] Running Claude analysis...');
    const result = await analyzeApplication({
      jobText: normalizedJob,
      resumeText,
      jobTitle: jobTitle || '',
      company: company || '',
    });

    res.json({
      success: true,
      meta: {
        resumePages: pages,
        jobTextLength: normalizedJob.length,
        jobSource: jobUrl ? 'url' : 'text',
      },
      ...result,
    });
  } catch (err) {
    next(err);
  }
});

/**
 * POST /api/parse-job
 * Scrape and return job text without running full analysis (useful for testing).
 */
router.post('/parse-job', async (req, res, next) => {
  try {
    const { jobUrl, jobText } = req.body;

    if (!jobUrl && !jobText) {
      return res.status(400).json({ error: 'Either jobUrl or jobText is required' });
    }

    let text;
    if (jobUrl) {
      text = await scrapeJobFromUrl(jobUrl);
    } else {
      text = jobText;
    }

    const normalized = normalizeJobText(text);
    res.json({ success: true, text: normalized, length: normalized.length });
  } catch (err) {
    next(err);
  }
});

/**
 * POST /api/parse-resume
 * Parse resume PDF and return extracted text (useful for testing).
 */
router.post('/parse-resume', upload.single('resumeFile'), async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'Resume PDF is required (field: resumeFile)' });
    }

    const { text, pages, info } = await parseResumePdf(req.file.buffer);
    res.json({ success: true, text, pages, info });
  } catch (err) {
    next(err);
  }
});

export default router;
