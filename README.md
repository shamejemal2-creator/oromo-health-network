# Oromo Health Network

A responsive, multilingual health-education website for Afaan Oromoo, English and Amharic.

## Website

- Production site: https://oromohealthwebsitevercel.app
- Repository: https://github.com/shamejemal2-creator/oromo-health-network

## Main pages

- `index.html` — public home page, health topics, article search and contact section.
- `article.html` — individual approved health articles and reader comments.
- `account.html` — sign-up, login, password reset, profile management, professional registration and article submissions.
- `admin.html` — restricted administration for contact messages, professional registrations, article submissions and reader comments.
- `privacy.html` — privacy policy in Afaan Oromoo, English and Amharic.

## Technology

- Static HTML, CSS and JavaScript; no build step is required.
- Supabase is used for authentication, database operations and profile-photo storage.
- Vercel is used to host the static website.
- The Supabase browser key in the frontend must be a publishable/anon key only. Never place a Supabase service-role key or other secret in client-side files.

## Publishing

The repository can be imported into Vercel as a static site:

1. Import this GitHub repository into Vercel.
2. Select **Other** as the framework preset.
3. Leave the build command empty.
4. Use the repository root as the output directory.
5. Deploy.

When GitHub is connected to Vercel, commits to the production branch can trigger a deployment automatically. Confirm the deployment status in the Vercel dashboard before announcing a change as live.

## Supabase and access control

The website depends on the Supabase project configured in the client-side scripts. Keep Row Level Security enabled and review policies whenever a table or storage bucket is added or changed. Public visitors should only be able to read content explicitly approved for public display. Administrative actions must remain restricted to the designated administrator account. Do not grant public access to contact messages or private account data.

Profile-photo uploads require the `avatars` Storage bucket and owner-scoped storage policies. Verify the bucket and policies in Supabase before relying on uploads in production.

## Health-content standards

- Publish health information for education, not as a substitute for diagnosis or treatment.
- Have health claims and clinical instructions reviewed by a qualified health professional before publication.
- Only approved articles and comments should appear publicly.
- Avoid collecting or publishing unnecessary personal or sensitive health information.
- Keep the privacy policy aligned with actual data practices and the services in use.

## Local preview

Open `index.html` in a browser, or serve the repository with any simple static web server. Some Supabase-powered features require the deployed origin to be allowed in the Supabase Auth URL configuration.
