# Babisco World website

A responsive, colourful event-planning website with a GitHub-backed content studio.

## Pages
- `index.html` — company homepage, services, team, contact details and enquiry links.
- `catalog.html` — event gallery with image and video support.
- `admin/index.html` — private content management studio.

## Publishing the website
This is a static website and can be hosted with GitHub Pages. In the repository settings, enable Pages and select the production branch and root folder.

## Existing domain — keep it unchanged
This redesign does not require a new domain, registrar, DNS record, or hosting provider. Keep the website's current public domain and its existing DNS records exactly as they are. If the repository is already connected to a custom domain in GitHub Pages or another host, retain that existing domain/host configuration when deploying the updated `main` branch. Do not replace it with a new `github.io` address. No domain or DNS settings are changed by this project.

## Admin studio setup
1. Open `/admin/` on the deployed website.
2. Create a GitHub fine-grained personal access token limited to this repository.
3. Grant **Contents: Read and write** permission.
4. Paste the token into the admin connection screen. The token is kept in the current browser tab's session storage and is not included in the website source.
5. Manage projects, team profiles and company contact information, then choose **Publish changes**.

The admin studio writes the editable content to `content/site.json` and uploads selected media to `uploads/` using GitHub's Contents API. Publishing writes directly to the configured `main` branch. Restrict who can create/use a token with write access to this repository. Do not share the token.

## Media
The original repository media is retained. Portfolio uploads are limited to 8 MB per file by the admin interface; optimize large videos and host very large media on a dedicated video platform.

## Contact form
The enquiry form uses the visitor's email app when a public contact email is configured. If no email is configured, it offers a WhatsApp hand-off using the company phone number. Add and verify the official public email in the admin studio before launch.

## Important launch checks
- Verify the public phone number, email address, office address and social profile URLs.
- Confirm GitHub Pages is enabled and the production branch is the branch used for deployment.
- Create a dedicated GitHub fine-grained token for the administrator; never put a token in HTML, JavaScript or committed files.
