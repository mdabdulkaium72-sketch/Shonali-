"use client";

import * as React from "react";

/**
 * Shonali language support: Bangla (বাংলা) by default, English via the
 * navbar toggle. The choice is persisted in localStorage.
 *
 * Translations are keyed by the English source string, so `t("Scan")`
 * returns "স্ক্যান" in Bangla mode and "Scan" in English mode. Any string
 * missing from the dictionary falls back to the English source, which keeps
 * user/seed content (problem titles, grant names, …) untouched.
 * Use the `T` component from Server Components and the `useLanguage` hook
 * from Client Components.
 */

export type Language = "bn" | "en";

const STORAGE_KEY = "shonali:language";

const BN: Record<string, string> = {
  // ---- Navbar / Footer ----
  Home: "হোম",
  Scan: "স্ক্যান",
  Map: "মানচিত্র",
  Problems: "সমস্যা",
  Leaderboard: "লিডারবোর্ড",
  Grants: "অনুদান",
  Dashboard: "ড্যাশবোর্ড",
  "Scan a Problem": "সমস্যা স্ক্যান করুন",
  "Scan a problem": "সমস্যা স্ক্যান করুন",
  "Open menu": "মেনু খুলুন",
  "Close menu": "মেনু বন্ধ করুন",
  Explore: "ঘুরে দেখুন",
  Community: "কমিউনিটি",
  "Get Involved": "অংশ নিন",
  "Problem Map": "সমস্যার মানচিত্র",
  "Report a Problem": "সমস্যা জানান",
  "Report a problem": "সমস্যা জানান",
  "Share a Solution": "সমাধান শেয়ার করুন",
  "Find Funding": "অর্থায়ন খুঁজুন",
  "Spot a local problem, scan it with AI, learn how other communities solved it, and find the grants to fix it.":
    "আপনার এলাকার সমস্যা খুঁজুন, AI দিয়ে স্ক্যান করুন, অন্য কমিউনিটি কীভাবে সমাধান করেছে জানুন, আর ঠিক করার জন্য অনুদান খুঁজুন।",
  "Built for communities everywhere": "সব জায়গার কমিউনিটির জন্য তৈরি",
  "© {year} Shonali. All rights reserved.": "© {year} সোনালী। সর্বস্বত্ব সংরক্ষিত।",

  // ---- Categories / statuses / severity (display only; values stay English) ----
  "Water & Sanitation": "পানি ও স্যানিটেশন",
  "Roads & Transport": "রাস্তা ও পরিবহন",
  Electricity: "বিদ্যুৎ",
  "Waste Management": "বর্জ্য ব্যবস্থাপনা",
  Healthcare: "স্বাস্থ্যসেবা",
  Education: "শিক্ষা",
  Agriculture: "কৃষি",
  Housing: "আবাসন",
  Environment: "পরিবেশ",
  Safety: "নিরাপত্তা",
  "Internet & Tech": "ইন্টারনেট ও প্রযুক্তি",
  Other: "অন্যান্য",
  Open: "খোলা",
  "In Progress": "চলমান",
  Solved: "সমাধান হয়েছে",
  Resolved: "সমাধান হয়েছে",
  low: "কম",
  medium: "মাঝারি",
  high: "উচ্চ",
  critical: "জরুরি",
  "{severity} severity": "{severity} মাত্রা",
  Severity: "মাত্রা",
  Unknown: "অজানা",
  "{count} upvotes": "{count} আপভোট",

  // ---- Home ----
  "Community problem-solving, powered by AI": "AI-চালিত কমিউনিটি সমস্যা সমাধান",
  "See a problem.": "সমস্যা দেখুন।",
  "Scan it.": "স্ক্যান করুন।",
  "Solve it together.": "একসাথে সমাধান করুন।",
  "Shonali turns a single photo into a clear diagnosis and a public, mappable report — so broken roads, blocked drains, and neglected corners of your neighbourhood finally get seen, prioritised, and fixed.":
    "সোনালী একটি ছবিকে স্পষ্ট রোগনির্ণয় ও মানচিত্রে দেখা যায় এমন প্রকাশ্য রিপোর্টে পরিণত করে — যাতে ভাঙা রাস্তা, বন্ধ ড্রেন আর অবহেলিত কোণগুলো অবশেষে সবার নজরে আসে, গুরুত্ব পায় এবং ঠিক হয়।",
  "View the map": "মানচিত্র দেখুন",
  "Browse problems": "সমস্যা দেখুন",
  "Instant AI diagnosis": "তাৎক্ষণিক AI রোগনির্ণয়",
  "Safety warnings included": "নিরাপত্তা সতর্কতাসহ",
  "Works in any city, anywhere": "যেকোনো শহরে, যেকোনো জায়গায় কাজ করে",
  "What Shonali does": "সোনালী কী করে",
  "Everything a community needs to fix what's broken":
    "যা ভেঙেছে তা ঠিক করতে কমিউনিটির যা যা লাগে",
  "Reporting a problem used to mean phone calls, paperwork, and waiting. Shonali makes it as simple as taking a photo.":
    "আগে সমস্যা জানানো মানেই ছিল ফোন কল, কাগজপত্র আর অপেক্ষা। সোনালী এটাকে ছবি তোলার মতোই সহজ করেছে।",
  "AI problem scanner": "AI সমস্যা স্ক্যানার",
  "Snap a photo of a broken road, a leaking pipe, or a pile of waste. Shonali's AI identifies the issue, rates its severity, and suggests practical next steps with an estimated cost.":
    "ভাঙা রাস্তা, ফুটো পাইপ বা ময়লার স্তূপের ছবি তুলুন। সোনালীর AI সমস্যাটি চিহ্নিত করে, এর মাত্রা নির্ধারণ করে এবং আনুমানিক খরচসহ বাস্তবসম্মত পরবর্তী পদক্ষেপ সাজেস্ট করে।",
  "Try the scanner": "স্ক্যানার ব্যবহার করুন",
  "Live community map": "লাইভ কমিউনিটি মানচিত্র",
  "See reported problems around you on an interactive map. Spot patterns in your neighbourhood and find the issues that need attention first.":
    "ইন্টারঅ্যাক্টিভ মানচিত্রে আপনার আশপাশে জানানো সমস্যাগুলো দেখুন। আপনার এলাকার ধরন বুঝুন এবং কোন সমস্যাগুলো আগে মনোযোগ পাওয়া উচিত তা খুঁজুন।",
  "Explore the map": "মানচিত্র ঘুরে দেখুন",
  "Problems & solutions": "সমস্যা ও সমাধান",
  "Browse problems reported by your community, upvote the ones that matter most, and share solutions that others can learn from and reuse.":
    "আপনার কমিউনিটির জানানো সমস্যাগুলো দেখুন, সবচেয়ে গুরুত্বপূর্ণগুলোতে আপভোট দিন, আর এমন সমাধান শেয়ার করুন যা থেকে অন্যরা শিখতে ও আবার ব্যবহার করতে পারে।",
  "Built for communities": "কমিউনিটির জন্য তৈরি",
  "From a single street to a whole city, Shonali turns scattered complaints into a shared, visible list that neighbours and local leaders can act on together.":
    "একটি রাস্তা থেকে পুরো শহর পর্যন্ত, সোনালী ছড়িয়ে-ছিটিয়ে থাকা অভিযোগগুলোকে একটি যৌথ, দৃশ্যমান তালিকায় পরিণত করে, যাতে প্রতিবেশী ও স্থানীয় নেতারা একসাথে পদক্ষেপ নিতে পারেন।",
  "Join your community": "আপনার কমিউনিটিতে যোগ দিন",
  "How it works": "কীভাবে কাজ করে",
  "From photo to fix in three steps": "ছবি থেকে সমাধান — তিন ধাপে",
  "Step 1": "ধাপ ১",
  "Step 2": "ধাপ ২",
  "Step 3": "ধাপ ৩",
  "Spot it & snap it": "দেখুন ও ছবি তুলুন",
  "Notice something wrong in your area? Take a photo and add a short description of what you see.":
    "আপনার এলাকায় কিছু সমস্যা চোখে পড়েছে? ছবি তুলুন এবং যা দেখছেন তার সংক্ষিপ্ত বিবরণ যোগ করুন।",
  "Get an AI diagnosis": "AI রোগনির্ণয় পান",
  "Our AI classifies the problem, judges how urgent it is, and outlines repair steps, safety warnings, and a rough cost estimate.":
    "আমাদের AI সমস্যাটিকে শ্রেণিবদ্ধ করে, কতটা জরুরি তা বিচার করে এবং মেরামতের ধাপ, নিরাপত্তা সতর্কতা ও আনুমানিক খরচের হিসাব দেয়।",
  "Publish & solve together": "প্রকাশ করুন ও একসাথে সমাধান করুন",
  "Publish the problem to the community map so neighbours can upvote it, offer solutions, and track progress until it's fixed.":
    "সমস্যাটি কমিউনিটি মানচিত্রে প্রকাশ করুন, যাতে প্রতিবেশীরা আপভোট দিতে, সমাধান দিতে এবং ঠিক না হওয়া পর্যন্ত অগ্রগতি দেখতে পারেন।",
  "1 photo": "১টি ছবি",
  "is all it takes to start a report": "দিয়েই রিপোর্ট শুরু করা যায়",
  "3 steps": "৩টি ধাপ",
  "from spotting a problem to publishing it": "সমস্যা দেখা থেকে প্রকাশ করা পর্যন্ত",
  "open reporting, whenever you see an issue": "সমস্যা দেখলেই যেকোনো সময় রিপোর্ট করা যায়",
  "community-driven and transparent": "কমিউনিটি-চালিত ও স্বচ্ছ",
  "Your neighbourhood won't fix itself. Start with one photo.":
    "আপনার এলাকা নিজে নিজে ঠিক হবে না। একটি ছবি দিয়ে শুরু করুন।",
  "Scan the first problem you see today, publish it to the map, and invite your community to solve it with you.":
    "আজই প্রথম যে সমস্যাটি দেখবেন তা স্ক্যান করুন, মানচিত্রে প্রকাশ করুন এবং আপনার কমিউনিটিকে সাথে সমাধান করতে আমন্ত্রণ জানান।",
  "Scan a problem now": "এখনই সমস্যা স্ক্যান করুন",
  "See community problems": "কমিউনিটির সমস্যা দেখুন",

  // ---- Scan ----
  "AI Problem Scanner": "AI সমস্যা স্ক্যানার",
  "Upload a photo of a problem in your community and describe what you see. Shonali's AI will diagnose it, rate its severity, and outline how to fix it.":
    "আপনার কমিউনিটির কোনো সমস্যার ছবি আপলোড করুন এবং যা দেখছেন তা বর্ণনা করুন। সোনালীর AI এটি নির্ণয় করবে, মাত্রা নির্ধারণ করবে এবং কীভাবে ঠিক করা যায় তা জানাবে।",
  "Describe the problem": "সমস্যাটি বর্ণনা করুন",
  "A photo, a description, or both — plus where it is.":
    "ছবি, বিবরণ, বা দুটোই — সাথে এটি কোথায় তাও জানান।",
  Photo: "ছবি",
  "Preview of the problem you uploaded": "আপলোড করা সমস্যার ছবির প্রিভিউ",
  "Remove photo": "ছবি সরান",
  "Tap to upload a photo, or drag one here":
    "ছবি আপলোড করতে ট্যাপ করুন, বা এখানে টেনে আনুন",
  "Take a photo with camera": "ক্যামেরা দিয়ে ছবি তুলুন",
  "Choose photo from gallery": "গ্যালারি থেকে ছবি দিন",
  "JPG, PNG or WebP, up to 10 MB": "JPG, PNG বা WebP, সর্বোচ্চ ১০ MB",
  Description: "বিবরণ",
  "e.g. A large pothole in the middle of the road near the market entrance. Water collects in it after rain and rickshaws keep getting stuck.":
    "যেমন: বাজারের প্রবেশপথের কাছে রাস্তার মাঝখানে বড় একটি গর্ত। বৃষ্টির পর পানি জমে এবং রিকশা বারবার আটকে যায়।",
  "The more detail you give, the better the diagnosis.":
    "যত বিস্তারিত দেবেন, রোগনির্ণয় তত ভালো হবে।",
  Category: "বিভাগ",
  "Let the AI decide": "AI-কে ঠিক করতে দিন",
  Country: "দেশ",
  "e.g. Bangladesh": "যেমন: Bangladesh",
  City: "শহর",
  "e.g. Sylhet": "যেমন: Sylhet",
  "Location coordinates": "অবস্থানের স্থানাঙ্ক",
  "(optional)": "(ঐচ্ছিক)",
  Latitude: "অক্ষাংশ",
  Longitude: "দ্রাঘিমাংশ",
  "Latitude, e.g. 24.9045": "অক্ষাংশ, যেমন 24.9045",
  "Longitude, e.g. 91.8611": "দ্রাঘিমাংশ, যেমন 91.8611",
  "Use my location": "আমার অবস্থান ব্যবহার করুন",
  "Coordinates put your problem on the community map.":
    "স্থানাঙ্ক দিলে আপনার সমস্যাটি কমিউনিটি মানচিত্রে দেখা যাবে।",
  "Analysing your problem…": "আপনার সমস্যা বিশ্লেষণ করা হচ্ছে…",
  "Scan with AI": "AI দিয়ে স্ক্যান করুন",
  "Recommended steps": "প্রস্তাবিত ধাপসমূহ",
  "Estimated cost:": "আনুমানিক খরচ:",
  "Safety warnings": "নিরাপত্তা সতর্কতা",
  "Problem published!": "সমস্যা প্রকাশিত হয়েছে!",
  "It is now visible to your community on the map and in the problems list.":
    "এটি এখন আপনার কমিউনিটির কাছে মানচিত্রে ও সমস্যার তালিকায় দৃশ্যমান।",
  "It is now visible to your community in the problems list.":
    "এটি এখন আপনার কমিউনিটির কাছে সমস্যার তালিকায় দৃশ্যমান।",
  "View problem": "সমস্যা দেখুন",
  "View problems": "সমস্যাগুলো দেখুন",
  "Publishing…": "প্রকাশ করা হচ্ছে…",
  "Publish problem": "সমস্যা প্রকাশ করুন",
  "Publishing shares this problem with your community so neighbours can upvote it and offer solutions. You need to be signed in.":
    "প্রকাশ করলে এই সমস্যাটি আপনার কমিউনিটির সাথে শেয়ার হবে, যাতে প্রতিবেশীরা আপভোট দিতে ও সমাধান দিতে পারেন। এর জন্য সাইন ইন করা থাকতে হবে।",
  "Please choose an image file (JPG, PNG, WebP, …).":
    "অনুগ্রহ করে একটি ছবির ফাইল বেছে নিন (JPG, PNG, WebP, …)।",
  "That image is larger than 10 MB. Please choose a smaller photo.":
    "ছবিটি ১০ MB-এর চেয়ে বড়। অনুগ্রহ করে ছোট ছবি বেছে নিন।",
  "Geolocation is not supported by this browser.":
    "এই ব্রাউজারে অবস্থান শনাক্তকরণ সমর্থিত নয়।",
  "We couldn't get your location. You can type the coordinates manually, or leave them blank.":
    "আপনার অবস্থান পাওয়া যায়নি। স্থানাঙ্ক নিজে লিখতে পারেন, বা খালি রাখতে পারেন।",
  "Add a photo, a description, or both so the AI has something to analyse.":
    "ছবি, বিবরণ, বা দুটোই যোগ করুন যাতে AI বিশ্লেষণ করতে পারে।",
  "Please add the country and city where the problem is.":
    "সমস্যাটি কোন দেশে ও কোন শহরে তা যোগ করুন।",
  "Latitude and longitude must be provided together, or both left blank.":
    "অক্ষাংশ ও দ্রাঘিমাংশ একসাথে দিতে হবে, অথবা দুটোই খালি রাখতে হবে।",
  "Latitude must be a number between -90 and 90.":
    "অক্ষাংশ -৯০ থেকে ৯০-এর মধ্যে একটি সংখ্যা হতে হবে।",
  "Longitude must be a number between -180 and 180.":
    "দ্রাঘিমাংশ -১৮০ থেকে ১৮০-এর মধ্যে একটি সংখ্যা হতে হবে।",
  "The scanner returned an unexpected response (HTTP {status}). Please try again.":
    "স্ক্যানার অপ্রত্যাশিত উত্তর দিয়েছে (HTTP {status})। অনুগ্রহ করে আবার চেষ্টা করুন।",
  "The scan failed. Please try again.": "স্ক্যান ব্যর্থ হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।",
  "We couldn't reach the scanner. Check your connection and try again.":
    "স্ক্যানারে পৌঁছানো যায়নি। আপনার সংযোগ পরীক্ষা করে আবার চেষ্টা করুন।",
  "You need to sign in before publishing a problem to the community. Please sign in, then press “Publish problem” again — your scan result will stay on this page.":
    "কমিউনিটিতে সমস্যা প্রকাশের আগে সাইন ইন করতে হবে। সাইন ইন করে আবার “সমস্যা প্রকাশ করুন” চাপুন — আপনার স্ক্যানের ফল এই পৃষ্ঠাতেই থাকবে।",
  "Photo upload failed: {message}. Check that the \"problem-images\" storage bucket exists (see supabase/schema.sql), then try again.":
    "ছবি আপলোড ব্যর্থ হয়েছে: {message}। \"problem-images\" স্টোরেজ বাকেট আছে কিনা পরীক্ষা করুন (supabase/schema.sql দেখুন), তারপর আবার চেষ্টা করুন।",
  "Publishing failed: {message}. Please try again.":
    "প্রকাশ ব্যর্থ হয়েছে: {message}। অনুগ্রহ করে আবার চেষ্টা করুন।",
  "Something went wrong while publishing. Check your connection and try again.":
    "প্রকাশের সময় কিছু সমস্যা হয়েছে। আপনার সংযোগ পরীক্ষা করে আবার চেষ্টা করুন।",
  "Community problem": "কমিউনিটির সমস্যা",

  // ---- Map ----
  "Loading the community map…": "কমিউনিটি মানচিত্র লোড হচ্ছে…",
  "Community map": "কমিউনিটি মানচিত্র",
  "Problems around you": "আপনার আশপাশের সমস্যা",
  "Every gold pin is a problem reported by someone in the community. Tap a pin to see what's wrong, then open the problem to upvote it or share a solution.":
    "প্রতিটি সোনালী পিন কমিউনিটির কারো জানানো একটি সমস্যা। কী সমস্যা তা দেখতে পিনে ট্যাপ করুন, তারপর সমস্যাটি খুলে আপভোট দিন বা সমাধান শেয়ার করুন।",
  "Reported problem": "জানানো সমস্যা",
  "{count} problem on the map": "মানচিত্রে {count}টি সমস্যা",
  "{count} problems on the map": "মানচিত্রে {count}টি সমস্যা",
  "{count} reported in total": "মোট {count}টি জানানো হয়েছে",
  "{count} country": "{count}টি দেশ",
  "{count} countries": "{count}টি দেশ",
  "No problems on the map yet": "মানচিত্রে এখনো কোনো সমস্যা নেই",
  "Be the first to put a gold pin on the map. Scan a problem near you, add its location, and publish it for your community.":
    "মানচিত্রে প্রথম সোনালী পিনটি আপনিই বসান। আপনার কাছের একটি সমস্যা স্ক্যান করুন, অবস্থান যোগ করুন এবং কমিউনিটির জন্য প্রকাশ করুন।",
  "Scan the first problem": "প্রথম সমস্যাটি স্ক্যান করুন",
  "{count} problem has no coordinates yet, so it isn't shown on the map. You can still find it in the":
    "{count}টি সমস্যার এখনো স্থানাঙ্ক নেই, তাই মানচিত্রে দেখা যাচ্ছে না। আপনি এটি পাবেন",
  "{count} problems have no coordinates yet, so they aren't shown on the map. You can still find them in the":
    "{count}টি সমস্যার এখনো স্থানাঙ্ক নেই, তাই মানচিত্রে দেখা যাচ্ছে না। আপনি সেগুলো পাবেন",
  "problems list": "সমস্যার তালিকায়",
  "On the map right now": "এখন মানচিত্রে আছে",
  "All problems": "সব সমস্যা",
  "Location not specified": "অবস্থান দেওয়া হয়নি",
  "View problem →": "সমস্যা দেখুন →",
  "Map of community problems": "কমিউনিটির সমস্যার মানচিত্র",

  // ---- Problems list / explorer ----
  "Shonali · Golden communities": "সোনালী · সোনালী কমিউনিটি",
  "Community Problems": "কমিউনিটির সমস্যা",
  "Real problems reported by real people — from broken tube wells to flooded roads. Search, filter, upvote what matters most, and help your community shine.":
    "আসল মানুষের জানানো আসল সমস্যা — ভাঙা টিউবওয়েল থেকে পানিতে ডোবা রাস্তা পর্যন্ত। খুঁজুন, ফিল্টার করুন, সবচেয়ে গুরুত্বপূর্ণটিতে আপভোট দিন এবং আপনার কমিউনিটিকে উজ্জ্বল হতে সাহায্য করুন।",
  "Search problems, places, keywords…": "সমস্যা, জায়গা, কীওয়ার্ড খুঁজুন…",
  "Search problems": "সমস্যা খুঁজুন",
  "Filter by category": "বিভাগ অনুযায়ী ফিল্টার করুন",
  "All categories": "সব বিভাগ",
  "Filter by country": "দেশ অনুযায়ী ফিল্টার করুন",
  "All countries": "সব দেশ",
  Status: "অবস্থা",
  "Filter by status": "অবস্থা অনুযায়ী ফিল্টার করুন",
  "All statuses": "সব অবস্থা",
  "Showing {shown} of {total} problem": "{total}টি সমস্যার মধ্যে {shown}টি দেখানো হচ্ছে",
  "Showing {shown} of {total} problems": "{total}টি সমস্যার মধ্যে {shown}টি দেখানো হচ্ছে",
  "Clear filters": "ফিল্টার মুছুন",
  "No problems match your filters": "আপনার ফিল্টারের সাথে কোনো সমস্যা মিলছে না",
  "No community problems have been reported yet. Be the first to shine a light on one.":
    "এখনো কোনো কমিউনিটি সমস্যা জানানো হয়নি। প্রথমটিতে আলো ফেলুন আপনিই।",
  "Try a different search term, or clear the filters to see every reported problem.":
    "অন্য শব্দ দিয়ে খুঁজুন, বা সব জানানো সমস্যা দেখতে ফিল্টার মুছে ফেলুন।",
  "Clear all filters": "সব ফিল্টার মুছুন",

  // ---- Problem detail / upvote ----
  "Back to all problems": "সব সমস্যায় ফিরে যান",
  "Reported {date}": "{date} তারিখে জানানো হয়েছে",
  "About this problem": "এই সমস্যা সম্পর্কে",
  "AI Diagnosis": "AI রোগনির্ণয়",
  "An AI-assisted assessment of the likely cause and severity.":
    "সম্ভাব্য কারণ ও মাত্রা সম্পর্কে AI-সহায়ক মূল্যায়ন।",
  "AI diagnosis is pending for this report. Check back soon — or share a solution below if you know how to fix it.":
    "এই রিপোর্টের AI রোগনির্ণয় এখনো বাকি। শীঘ্রই আবার দেখুন — অথবা ঠিক করার উপায় জানলে নিচে সমাধান শেয়ার করুন।",
  Solutions: "সমাধানসমূহ",
  "No solutions yet": "এখনো কোনো সমাধান নেই",
  "Know a fix that worked in your community? Solutions shared here help other places solve the same problem faster.":
    "আপনার কমিউনিটিতে কাজ করেছে এমন সমাধান জানেন? এখানে শেয়ার করা সমাধান অন্য জায়গায় একই সমস্যা দ্রুত সমাধানে সাহায্য করে।",
  Verified: "যাচাইকৃত",
  "Proven in {country}": "{country}-তে প্রমাণিত",
  Upvote: "আপভোট দিন",
  Upvoted: "আপভোট দেওয়া হয়েছে",
  "Upvoted, {count} upvotes": "আপভোট দেওয়া হয়েছে, {count} আপভোট",
  "Upvote this problem, {count} upvotes": "এই সমস্যায় আপভোট দিন, {count} আপভোট",
  "Could not save your vote: {message}": "আপনার ভোট সংরক্ষণ করা যায়নি: {message}",
  "Could not save your vote. Please try again.":
    "আপনার ভোট সংরক্ষণ করা যায়নি। অনুগ্রহ করে আবার চেষ্টা করুন।",

  // ---- Leaderboard ----
  "Shonali Heroes": "সোনালী হিরো",
  "Hero Leaderboard": "হিরো লিডারবোর্ড",
  "Heroes earn points by reporting problems, sharing solutions that work, and helping their communities shine.":
    "সমস্যা জানিয়ে, কার্যকর সমাধান শেয়ার করে এবং কমিউনিটিকে উজ্জ্বল হতে সাহায্য করে হিরোরা পয়েন্ট অর্জন করেন।",
  "No heroes yet": "এখনো কোনো হিরো নেই",
  "Report a problem or share a solution to become the first name on the leaderboard.":
    "লিডারবোর্ডে প্রথম নাম হতে সমস্যা জানান বা সমাধান শেয়ার করুন।",
  "Anonymous hero": "অজ্ঞাত হিরো",
  "Hero Points": "হিরো পয়েন্ট",
  "{points} Hero Points": "{points} হিরো পয়েন্ট",
  "1st": "১ম",
  "2nd": "২য়",
  "3rd": "৩য়",
  "Rank {rank}": "র‌্যাংক {rank}",
  Rank: "র‌্যাংক",
  Hero: "হিরো",
  Location: "অবস্থান",
  "The podium is set — report a problem to join the ranking.":
    "পোডিয়াম তৈরি — র‌্যাংকিংয়ে যোগ দিতে একটি সমস্যা জানান।",

  // ---- Grants ----
  "Fund the fix": "সমাধানে অর্থায়ন করুন",
  "Grants & Funding": "অনুদান ও অর্থায়ন",
  "Money exists to fix community problems — the hard part is finding it. Browse grants by category and country, watch the deadlines, and apply directly with the provider.":
    "কমিউনিটির সমস্যা ঠিক করার অর্থ আছে — কঠিন হলো তা খুঁজে পাওয়া। বিভাগ ও দেশ অনুযায়ী অনুদান দেখুন, সময়সীমা খেয়াল করুন এবং সরাসরি প্রদানকারীর কাছে আবেদন করুন।",
  "Search grants or providers…": "অনুদান বা প্রদানকারী খুঁজুন…",
  "Search grants": "অনুদান খুঁজুন",
  "Showing {shown} of {total} grant": "{total}টি অনুদানের মধ্যে {shown}টি দেখানো হচ্ছে",
  "Showing {shown} of {total} grants": "{total}টি অনুদানের মধ্যে {shown}টি দেখানো হচ্ছে",
  "No grants match your filters": "আপনার ফিল্টারের সাথে কোনো অনুদান মিলছে না",
  "No grants are listed yet. Check back soon — new funding is added regularly.":
    "এখনো কোনো অনুদান তালিকাভুক্ত হয়নি। শীঘ্রই আবার দেখুন — নিয়মিত নতুন অর্থায়ন যোগ হয়।",
  "Try another category or country, or clear the filters to see every grant.":
    "অন্য বিভাগ বা দেশ চেষ্টা করুন, বা সব অনুদান দেখতে ফিল্টার মুছে ফেলুন।",
  Closed: "বন্ধ",
  "Up to {amount}": "সর্বোচ্চ {amount}",
  "From {amount}": "{amount} থেকে",
  "Amount varies": "পরিমাণ ভিন্ন হতে পারে",
  "Closed {date}": "{date} তারিখে বন্ধ হয়েছে",
  "Closes today · {date}": "আজই বন্ধ হচ্ছে · {date}",
  "{date} · {days} day left": "{date} · {days} দিন বাকি",
  "{date} · {days} days left": "{date} · {days} দিন বাকি",
  "Deadline: {label}": "সময়সীমা: {label}",
  "View grant": "অনুদান দেখুন",
  "Apply now": "এখনই আবেদন করুন",
  "Application link coming soon": "আবেদনের লিংক শীঘ্রই আসছে",

  // ---- Dashboard ----
  "Loading your dashboard…": "আপনার ড্যাশবোর্ড লোড হচ্ছে…",
  "Sign-in is not configured yet": "সাইন-ইন এখনো সেটআপ করা হয়নি",
  "This Shonali site is running without a Supabase backend, so accounts and personal dashboards are unavailable. You can still browse problems, heroes and grants.":
    "এই সোনালী সাইটটি Supabase ব্যাকএন্ড ছাড়া চলছে, তাই অ্যাকাউন্ট ও ব্যক্তিগত ড্যাশবোর্ড পাওয়া যাচ্ছে না। তবুও আপনি সমস্যা, হিরো ও অনুদান দেখতে পারবেন।",
  "View leaderboard": "লিডারবোর্ড দেখুন",
  "Welcome back, hero": "আবার স্বাগতম, হিরো",
  "Sign in to track your reported problems, upvotes and Hero Points. No password needed.":
    "আপনার জানানো সমস্যা, আপভোট ও হিরো পয়েন্ট দেখতে সাইন ইন করুন। পাসওয়ার্ড লাগবে না।",
  "Sign in": "সাইন ইন করুন",
  "We will email you a magic sign-in link, or continue with Google.":
    "আমরা আপনাকে ইমেইলে একটি ম্যাজিক সাইন-ইন লিংক পাঠাব, অথবা Google দিয়ে চালিয়ে যান।",
  "Check your inbox — we sent a sign-in link to {email}. Open it on this device to reach your dashboard.":
    "আপনার ইনবক্স দেখুন — আমরা {email} ঠিকানায় সাইন-ইন লিংক পাঠিয়েছি। ড্যাশবোর্ডে যেতে এই ডিভাইসেই লিংকটি খুলুন।",
  "Email address": "ইমেইল ঠিকানা",
  "Sending link…": "লিংক পাঠানো হচ্ছে…",
  "Email me a magic link": "আমাকে ম্যাজিক লিংক ইমেইল করুন",
  or: "অথবা",
  "Redirecting to Google…": "Google-এ নিয়ে যাওয়া হচ্ছে…",
  "Continue with Google": "Google দিয়ে চালিয়ে যান",
  "Sign out": "সাইন আউট করুন",
  "Signing out…": "সাইন আউট করা হচ্ছে…",
  "Loading your problems and points…": "আপনার সমস্যা ও পয়েন্ট লোড হচ্ছে…",
  "Something went wrong": "কিছু সমস্যা হয়েছে",
  "Try again": "আবার চেষ্টা করুন",
  "Your hero profile has not been created yet — your Hero Points will appear here once it is set up.":
    "আপনার হিরো প্রোফাইল এখনো তৈরি হয়নি — সেটআপ হলেই আপনার হিরো পয়েন্ট এখানে দেখা যাবে।",
  "Problems reported": "জানানো সমস্যা",
  "Upvotes received": "পাওয়া আপভোট",
  "Your reported problems": "আপনার জানানো সমস্যা",
  "You have not reported a problem yet": "আপনি এখনো কোনো সমস্যা জানাননি",
  "Spot a broken road, a dry tube well, or a flooded lane? Report it and earn Hero Points when your community upvotes it.":
    "ভাঙা রাস্তা, শুকনো টিউবওয়েল বা পানিতে ডোবা গলি দেখেছেন? জানান এবং কমিউনিটি আপভোট দিলে হিরো পয়েন্ট অর্জন করুন।",
  "Report your first problem": "আপনার প্রথম সমস্যাটি জানান",
  "Your stats": "আপনার পরিসংখ্যান",
  "Could not check your session.": "আপনার সেশন পরীক্ষা করা যায়নি।",
  "Could not load your dashboard. Please refresh and try again.":
    "আপনার ড্যাশবোর্ড লোড করা যায়নি। অনুগ্রহ করে রিফ্রেশ করে আবার চেষ্টা করুন।",
  "Enter your email address first.": "প্রথমে আপনার ইমেইল ঠিকানা দিন।",
  "Could not send the sign-in link. Please try again.":
    "সাইন-ইন লিংক পাঠানো যায়নি। অনুগ্রহ করে আবার চেষ্টা করুন।",
  "Could not start Google sign-in. Please try again.":
    "Google সাইন-ইন শুরু করা যায়নি। অনুগ্রহ করে আবার চেষ্টা করুন।",
  "Could not sign out. Please try again.":
    "সাইন আউট করা যায়নি। অনুগ্রহ করে আবার চেষ্টা করুন।",

  // ---- Loading / error / 404 ----
  "Loading Shonali…": "সোনালী লোড হচ্ছে…",
  "An unexpected error occurred. Please try again — if it keeps happening, check your connection.":
    "অপ্রত্যাশিত সমস্যা হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন — বারবার হলে আপনার সংযোগ পরীক্ষা করুন।",
  "Page not found": "পৃষ্ঠা পাওয়া যায়নি",
  "This page may have been solved already — or never existed.":
    "এই পৃষ্ঠাটি হয়তো ইতিমধ্যে সমাধান হয়ে গেছে — অথবা কখনো ছিলই না।",
  "Back to home": "হোমে ফিরে যান",
};

export type TranslateVars = Record<string, string | number>;

function interpolate(text: string, vars?: TranslateVars): string {
  if (!vars) return text;
  return text.replace(/\{(\w+)\}/g, (match, name: string) =>
    name in vars ? String(vars[name]) : match
  );
}

export function translate(
  lang: Language,
  source: string,
  vars?: TranslateVars
): string {
  const text = lang === "bn" ? BN[source] ?? source : source;
  return interpolate(text, vars);
}

interface LanguageContextValue {
  lang: Language;
  setLang: (lang: Language) => void;
  t: (source: string, vars?: TranslateVars) => string;
}

const LanguageContext = React.createContext<LanguageContextValue>({
  lang: "bn",
  setLang: () => {},
  t: (source, vars) => translate("bn", source, vars),
});

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  // Bangla is the default on first paint (server and client agree, so no
  // hydration mismatch); a saved English choice is applied after mount.
  const [lang, setLangState] = React.useState<Language>("bn");

  React.useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved === "en" || saved === "bn") setLangState(saved);
    } catch {
      // localStorage unavailable — Bangla default still applies.
    }
  }, []);

  React.useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const setLang = React.useCallback((next: Language) => {
    setLangState(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // ignore storage failures
    }
  }, []);

  const value = React.useMemo<LanguageContextValue>(
    () => ({
      lang,
      setLang,
      t: (source, vars) => translate(lang, source, vars),
    }),
    [lang, setLang]
  );

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage(): LanguageContextValue {
  return React.useContext(LanguageContext);
}

/** Translated text for use inside Server Components. */
export function T({ en, vars }: { en: string; vars?: TranslateVars }) {
  const { t } = useLanguage();
  return <>{t(en, vars)}</>;
}
