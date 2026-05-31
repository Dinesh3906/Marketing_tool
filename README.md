# GrowthOS Automation Studio

A standalone browser tool for turning product details into review-ready social posts, then publishing approved drafts through user-provided endpoints or automation webhooks.

## Use

Open `index.html` in a browser, fill in the product fields, add platform connector endpoints/API tokens, generate a review queue, approve drafts, then publish the approved posts.

The app saves the current draft and connector values in local browser storage. For production use, connect the publish endpoints to a secure backend or automation service so platform secrets are not exposed in frontend code.
