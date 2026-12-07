# JKUSA Constitutional Academy (JCA) — MVP

**Understand Your Constitution. Know Your Power.**

A mobile-first, installable learning prototype for studying the supplied JKUSA Constitution and supplementary parliamentary procedure.

## Included
- Responsive learner dashboard and 14-module curriculum.
- Lesson pages, knowledge checks, progress tracking in browser local storage.
- Source library with document status and known verification issues.
- Optional server-side AI tutor endpoint (`/api/tutor`) using the OpenAI Responses API. The API key stays server-side.
- PWA manifest and service worker for caching the learning interface and content.
- Vercel deployment configuration.

## Run locally
Because the learner app is static, you can run it with Python:

```bash
python -m http.server 8000 --directory public
```

Open `http://localhost:8000`. The AI endpoint will not work with this simple static server. For tutor testing, deploy to Vercel and configure the environment variables below, or run a compatible local Python serverless adapter.

## Deploy to Vercel
1. Extract the ZIP and push the folder to a new GitHub repository.
2. Import that repository in Vercel.
3. Add `OPENAI_API_KEY` in Project Settings → Environment Variables.
4. Optionally set `OPENAI_MODEL` to an account-enabled model.
5. Deploy.

The tutor endpoint is optional; the lessons and knowledge checks work without it. Never put the API key in browser JavaScript.

## Product and governance caveats
- The primary source file is titled *The J.K.U.S.A Constitution Reviewed 2022*. Article 8(i) says it comes into effect after JKUSA adoption and University Senate approval. The supplied file does not independently prove those steps or exclude later amendments.
- The supplied *JKUSA Standing Orders, Second Edition (2019)* state that they were adopted on 2 August 2019 under the JKUSA Constitution 2017 and are to be read with that 2017 Constitution. Whether they were later amended, replaced or aligned to the reviewed 2022 Constitution is unverified.
- The supplied JKUSA magazine is used only as historical reporting/case-study material, not as legal authority.
- The 70% assessment threshold is a provisional product default and requires approval before official certification. This MVP does not issue certificates.
- Progress is stored locally in the browser. There is no user account, cloud sync, administrator portal, server-side learner record or formal exam engine yet.
- Do not use learner data for political campaigning, candidate profiling or public ranking.

## Next production milestones
1. Obtain authoritative confirmation of Constitution adoption/Senate approval, later amendments and current Standing Orders.
2. Have legal/JKUSA reviewers approve the source register, lesson text, assessment bank and pass threshold.
3. Add Firebase Authentication and Firestore with strict security rules, consent, export and deletion controls.
4. Add reviewer/admin workflows, versioned source ingestion, citations and audited content changes.
5. Add approved final assessment, certificate issuance/QR verification and accessible offline lesson downloads.
6. Complete a Kenya Data Protection Act review and assess whether a DPIA is required before collecting learner data.

## Design
Navy `#142A45`, blue `#244D78`, gold `#D6AD62`, off-white `#F3F5F8`; DM Sans and Manrope.
