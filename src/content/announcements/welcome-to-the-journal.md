---
title: "Welcome to the Journal"
description: "Announcements, release notes and build stories from twelve independent software projects — now published as proper articles."
pubDate: 2026-12-31
tags: ["site", "meta"]
heroImage: "/img/og-card.png"
heroAlt: "JuggyBob — twelve independent software projects"
---

This is the first entry in the Journal — a new section of this site where
everything announcement-shaped now lives in one place: release notes for
my apps, bigger build stories, and the occasional roundup of AI, tech
and ML news worth following. Until now, news lived only on release
pages and social posts. From here on it gets a permanent, linkable home.

## What will appear here

- **App announcements** — releases and changelogs for the Android apps,
  the Windows tools and the Rust utilities linked from the homepage.
- **Build stories** — longer pieces on how a project was actually built
  or a hard problem actually solved, with the numbers to prove it.
- **AI / tech / ML notes** — models, inference engines and local-AI
  developments that matter for the kind of software built here, tested
  against real hardware rather than press releases.

## How this page works

There is no CMS and no database behind the Journal. Every post starts
life as a single Markdown file with a small block of frontmatter —
title, description, date, tags, cover image — inside this website's
repository. The site is built with Astro into plain static HTML, so
each announcement is a fast, permanent URL with proper metadata and
structured data: it can be linked, shared, indexed and surfaced by
Google Discover like any other article.

> Three.js is powered by WebGL. This journal is powered by Markdown,
> a content collection, and `git push`.

That simplicity is deliberate. The whole site — pages, projects and
journal alike — is just files in a git repo, built and deployed as
static output. Nothing to host, nothing to break at 3 a.m., nothing
tracking readers.

## Written with Blogster

Posts here are written in **Blogster**, a small portable Windows app I
built for exactly this: https://github.com/JuggyBob/blogster

Blogster is Tauri-based (a Rust core with a webview frontend) and
deliberately boring about where its data lives — everything sits in
folders beside the executable: settings, drafts, tools, nothing in
`%LOCALAPPDATA%`, no registry, no OS keyring. From the editor it can:

- convert images to WebP and commit the post (Markdown + images)
  straight into this site's repository via the GitHub API;
- prepare the matching X post text (short enough to fit 280 characters
  including hashtags) and hand it off via clipboard, with the
  original-resolution images ready to drag onto the post;
- generate a vertical Short from the article — local text-to-speech,
  word-by-word karaoke subtitles, hero imagery — and upload it to the
  coding YouTube channel through the Data API after a one-time OAuth
  sign-in;
- embed YouTube videos in the article body and in the hero gallery by
  link only, so the repository never carries video files.

In short: one writing session produces the article, the social post
and the video, all from the same source.

## How it's made

The Journal is an Astro content collection (`src/content/announcements`)
with a schema that enforces the rules above — among others, that the
description plus hashtags always fits a single X post. The listing page
offers search, newest/oldest sorting and pagination; article pages get
a hero gallery (images and embedded videos), reading time, and
previous/next navigation.

New posts will be announced on X and as Shorts when they land here.
Until then: bookmark this page, and check back after every release.
