---
layout: editorial
title: Archive
permalink: /Archive/
---

<section class="archive-page">
  <h1>Archive</h1>
  {% assign archived_posts = site.posts | where: "archived", true %}
  {% assign years = archived_posts | group_by_exp: "post", "post.date | date: '%Y'" %}
  {% for year in years %}
  <section class="archive-year">
    <h2>{{ year.name }}</h2>
    {% for post in year.items %}
    <div class="archive-entry">
      <a href="{{ post.url | relative_url }}">{{ post.title | escape }}</a>
      <time datetime="{{ post.date | date: '%Y-%m-%d' }}">{{ post.date | date_to_string }}</time>
    </div>
    {% endfor %}
  </section>
  {% endfor %}
</section>
