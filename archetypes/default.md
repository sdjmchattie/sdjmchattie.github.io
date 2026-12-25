---
date: {{ time.Format "2006-01-02" .Date }}
draft: true
title: {{ replace .File.ContentBaseName "-" " " | title }}
description: |-
  Description
slug: {{ .File.ContentBaseName }}
image: /images/posts/{{ time.Format "2006" .Date }}/{{ .File.ContentBaseName }}.jpg
tags:
  - Blog Post
---

{{ "{{< tldr >}}" }}
Concise one-to-two sentence summary of the post.

- **Key takeaway:** Summarise an actionable takeaway.
- **Key takeaway:** Summarise another core takeaway.
- **Key takeaway:** Summarise a final takeaway.
{{ "{{< /tldr >}}" }}

Opening hook explaining why the topic matters or what problem it solves.

## Wrapping Up

Summarise the key takeaways, suggest related tags or posts, and close on an encouraging note.
