import { index, integer, sqliteTable, text } from "drizzle-orm/sqlite-core";
export const settings = sqliteTable("settings", {
  id: integer("id").primaryKey(),
  ownerId: text("owner_id").notNull(),
  businessName: text("business_name").notNull(),
  advisorName: text("advisor_name").notNull(),
  headline: text("headline").notNull(),
  introduction: text("introduction").notNull(),
  phone: text("phone").notNull(),
  phoneAlt: text("phone_alt").notNull().default(""),
  email: text("email").notNull(),
  city: text("city").notNull(),
  address: text("address").notNull().default(""),
  about: text("about").notNull().default(""),
  experience: text("experience").notNull().default(""),
  customersServed: text("customers_served").notNull().default(""),
  youtubeChannel: text("youtube_channel").notNull(),
  instagram: text("instagram").notNull(),
  linkedin: text("linkedin").notNull(),
  twitter: text("twitter").notNull().default(""),
  whatsapp: text("whatsapp").notNull().default(""),
  meetingUrl: text("meeting_url").notNull().default(""),
  theme: text("theme").notNull(),
  updatedAt: text("updated_at").notNull(),
});
export const appointments = sqliteTable("appointments", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  phone: text("phone").notNull(),
  topic: text("topic").notNull(),
  date: text("date").notNull(),
  note: text("note").notNull(),
  status: text("status").notNull().default("new"),
  createdAt: text("created_at").notNull(),
});
export const articles = sqliteTable("articles", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  title: text("title").notNull(),
  summary: text("summary").notNull(),
  body: text("body").notNull(),
  published: integer("published", { mode: "boolean" }).notNull().default(false),
  createdAt: text("created_at").notNull(),
  updatedAt: text("updated_at").notNull(),
});
export const plans = sqliteTable("plans", {
  id: integer("id").primaryKey({autoIncrement:true}),
  sourceKey: text("source_key").unique(),
  title: text("title").notNull(),
  category: text("category").notNull(),
  summary: text("summary").notNull(),
  description: text("description").notNull(),
  officialUrl: text("official_url").notNull().default(""),
  videoUrl: text("video_url").notNull().default(""),
  published: integer("published",{mode:"boolean"}).notNull().default(false),
  createdAt: text("created_at").notNull(),
  updatedAt: text("updated_at").notNull(),
});
export const analyticsDaily = sqliteTable("analytics_daily", {
  day:text("day").primaryKey(),
  pageViews:integer("page_views").notNull().default(0),
});
export const analyticsBrowsers = sqliteTable("analytics_browsers", {
  key:text("key").primaryKey(),
  day:text("day").notNull(),
},table=>[index("analytics_browsers_day_idx").on(table.day)]);
export const ownerLoginThrottle = sqliteTable("owner_login_throttle", {
  id:integer("id").primaryKey(),
  windowStart:integer("window_start").notNull(),
  attempts:integer("attempts").notNull(),
});
export const videoSettings = sqliteTable("video_settings", {
  id: integer("id").primaryKey(),
  mode: text("mode").notNull().default("review"),
  lastSyncAt: text("last_sync_at").notNull().default(""),
  channel: text("channel").notNull().default(""),
  lastError: text("last_error").notNull().default(""),
  featureMode: text("feature_mode").notNull().default("auto"),
  featuredId: text("featured_id").notNull().default(""),
  rankingComplete: integer("ranking_complete",{mode:"boolean"}).notNull().default(false),
});
export const managedVideos = sqliteTable("managed_videos", {
  id: text("id").primaryKey(),
  channel: text("channel").notNull(),
  title: text("title").notNull(),
  publishedAt: text("published_at").notNull(),
  status: text("status").notNull().default("pending"),
  pinned: integer("pinned", {mode:"boolean"}).notNull().default(false),
  availability: text("availability").notNull().default("available"),
  seenAt: text("seen_at").notNull(),
  isShort: integer("is_short", {mode:"boolean"}).notNull().default(false),
  viewCount: integer("view_count"),
});
