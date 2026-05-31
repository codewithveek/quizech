CREATE TABLE `game_sessions` (
	`id` varchar(36) NOT NULL,
	`user_id` varchar(36),
	`mode` enum('category','alphabet','speed','random') NOT NULL,
	`category` varchar(100),
	`alphabet_letter` varchar(1),
	`score` int NOT NULL DEFAULT 0,
	`questions_answered` int NOT NULL DEFAULT 0,
	`lifeline_used` boolean NOT NULL DEFAULT false,
	`completed` boolean NOT NULL DEFAULT false,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`completed_at` timestamp,
	CONSTRAINT `game_sessions_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `leaderboard` (
	`id` varchar(36) NOT NULL,
	`user_id` varchar(36) NOT NULL,
	`session_id` varchar(36) NOT NULL,
	`score` int NOT NULL,
	`mode` varchar(50),
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `leaderboard_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `session_questions` (
	`id` varchar(36) NOT NULL,
	`session_id` varchar(36) NOT NULL,
	`question_number` int NOT NULL,
	`question_text` text NOT NULL,
	`correct_answer` varchar(500) NOT NULL,
	`player_answer` varchar(500),
	`is_correct` boolean NOT NULL DEFAULT false,
	`time_taken_ms` int,
	`points_earned` int NOT NULL DEFAULT 0,
	`lifeline_used` boolean NOT NULL DEFAULT false,
	`category` varchar(100),
	`difficulty` enum('easy','medium','hard'),
	`created_at` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `session_questions_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `users` (
	`id` varchar(36) NOT NULL,
	`google_id` varchar(255),
	`email` varchar(255) NOT NULL,
	`email_verified` boolean NOT NULL DEFAULT false,
	`name` varchar(255),
	`avatar_url` text,
	`created_at` timestamp NOT NULL DEFAULT (now()),
	`updated_at` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `users_id` PRIMARY KEY(`id`),
	CONSTRAINT `users_google_id_unique` UNIQUE(`google_id`),
	CONSTRAINT `users_email_unique` UNIQUE(`email`)
);
--> statement-breakpoint
CREATE INDEX `game_sessions_user_idx` ON `game_sessions` (`user_id`);--> statement-breakpoint
CREATE INDEX `game_sessions_created_idx` ON `game_sessions` (`created_at`);--> statement-breakpoint
CREATE INDEX `leaderboard_score_idx` ON `leaderboard` (`score`);--> statement-breakpoint
CREATE INDEX `leaderboard_daily_idx` ON `leaderboard` (`created_at`,`score`);--> statement-breakpoint
CREATE INDEX `session_questions_session_idx` ON `session_questions` (`session_id`);--> statement-breakpoint
CREATE INDEX `session_questions_correct_idx` ON `session_questions` (`session_id`,`is_correct`);--> statement-breakpoint
CREATE INDEX `users_email_idx` ON `users` (`email`);--> statement-breakpoint
CREATE INDEX `users_google_id_idx` ON `users` (`google_id`);