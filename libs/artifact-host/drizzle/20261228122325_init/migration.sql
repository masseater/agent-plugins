CREATE TABLE `artifact_revisions` (
	`artifact_id` text NOT NULL,
	`number` integer NOT NULL,
	`kind` text NOT NULL,
	`hash` text NOT NULL,
	`entry_path` text NOT NULL,
	`content_type` text NOT NULL,
	`summary` text DEFAULT '' NOT NULL,
	`actor_id` text NOT NULL,
	`created_at` text NOT NULL,
	CONSTRAINT `artifact_revisions_pk` PRIMARY KEY(`artifact_id`, `number`)
);
--> statement-breakpoint
CREATE TABLE `artifact_states` (
	`artifact_id` text NOT NULL,
	`key` text NOT NULL,
	`value` text NOT NULL,
	`updated_by` text NOT NULL,
	`updated_at` text NOT NULL,
	CONSTRAINT `artifact_states_pk` PRIMARY KEY(`artifact_id`, `key`)
);
--> statement-breakpoint
CREATE TABLE `artifacts` (
	`id` text PRIMARY KEY,
	`slug` text NOT NULL UNIQUE,
	`title` text NOT NULL,
	`description` text DEFAULT '' NOT NULL,
	`project` text,
	`search_key` text DEFAULT '' NOT NULL,
	`visibility` text DEFAULT 'private' NOT NULL,
	`allowed_emails` text DEFAULT '[]' NOT NULL,
	`state_write_policy` text DEFAULT 'viewers' NOT NULL,
	`csp_mode` text DEFAULT 'strict' NOT NULL,
	`allowed_origins` text DEFAULT '[]' NOT NULL,
	`head_revision` integer NOT NULL,
	`pinned_revision` integer,
	`created_by` text NOT NULL,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL,
	`deleted_at` text
);
--> statement-breakpoint
CREATE TABLE `decisions` (
	`id` text PRIMARY KEY,
	`artifact_id` text NOT NULL,
	`revision` integer NOT NULL,
	`revision_hash` text NOT NULL,
	`kind` text NOT NULL,
	`question_key` text NOT NULL,
	`prompt` text NOT NULL,
	`chosen_value` text NOT NULL,
	`rationale` text DEFAULT '' NOT NULL,
	`injection_flagged` integer NOT NULL,
	`decided_by` text NOT NULL,
	`decided_at` text NOT NULL,
	`search_key` text DEFAULT '' NOT NULL
);
--> statement-breakpoint
CREATE TABLE `feedback_items` (
	`seq` integer PRIMARY KEY AUTOINCREMENT,
	`id` text NOT NULL UNIQUE,
	`artifact_id` text NOT NULL,
	`thread_id` text NOT NULL,
	`revision` integer NOT NULL,
	`author_kind` text NOT NULL,
	`author` text NOT NULL,
	`body` text NOT NULL,
	`anchor` text,
	`sent_to_ai` integer NOT NULL,
	`injection_flagged` integer NOT NULL,
	`status` text DEFAULT 'open' NOT NULL,
	`created_at` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `inbox_events` (
	`seq` integer PRIMARY KEY AUTOINCREMENT,
	`artifact_id` text NOT NULL,
	`actor_id` text NOT NULL,
	`blocking` integer NOT NULL,
	`payload` text NOT NULL,
	`created_at` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `inbox_watchers` (
	`consumer_id` text NOT NULL,
	`artifact_id` text NOT NULL,
	`notify` text,
	`acked_seq` integer NOT NULL,
	`created_at` text NOT NULL,
	CONSTRAINT `inbox_watchers_pk` PRIMARY KEY(`consumer_id`, `artifact_id`)
);
--> statement-breakpoint
CREATE TABLE `stopped_webhooks` (
	`url` text PRIMARY KEY,
	`stopped_at` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `api_tokens` (
	`id` text PRIMARY KEY,
	`name` text NOT NULL,
	`scope` text NOT NULL,
	`hash` text NOT NULL UNIQUE,
	`created_at` text NOT NULL,
	`revoked_at` text
);
--> statement-breakpoint
CREATE UNIQUE INDEX `artifact_revisions_hash_idx` ON `artifact_revisions` (`artifact_id`,`hash`);--> statement-breakpoint
CREATE INDEX `artifacts_updated_idx` ON `artifacts` (`updated_at`);--> statement-breakpoint
CREATE INDEX `artifacts_project_idx` ON `artifacts` (`project`,`updated_at`);--> statement-breakpoint
CREATE INDEX `decisions_artifact_idx` ON `decisions` (`artifact_id`,`decided_at`);--> statement-breakpoint
CREATE INDEX `feedback_items_artifact_idx` ON `feedback_items` (`artifact_id`,`seq`);--> statement-breakpoint
CREATE INDEX `feedback_items_thread_idx` ON `feedback_items` (`thread_id`);--> statement-breakpoint
CREATE INDEX `inbox_events_artifact_idx` ON `inbox_events` (`artifact_id`,`seq`);--> statement-breakpoint
CREATE INDEX `inbox_watchers_artifact_idx` ON `inbox_watchers` (`artifact_id`);--> statement-breakpoint
CREATE INDEX `inbox_watchers_notify_idx` ON `inbox_watchers` (`notify`);