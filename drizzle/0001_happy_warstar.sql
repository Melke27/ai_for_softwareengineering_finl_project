CREATE TABLE `alerts` (
	`id` int AUTO_INCREMENT NOT NULL,
	`region` varchar(100) NOT NULL,
	`disease` enum('dengue','malaria','influenza') NOT NULL,
	`risk_level` enum('low','medium','high','critical') NOT NULL,
	`message` text NOT NULL,
	`acknowledged` int NOT NULL DEFAULT 0,
	`acknowledged_by` int,
	`acknowledged_at` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `alerts_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `disease_cases` (
	`id` int AUTO_INCREMENT NOT NULL,
	`region` varchar(100) NOT NULL,
	`disease` enum('dengue','malaria','influenza') NOT NULL,
	`cases_reported` int NOT NULL DEFAULT 0,
	`date` timestamp NOT NULL,
	`population` int,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `disease_cases_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `model_metrics` (
	`id` int AUTO_INCREMENT NOT NULL,
	`model_version` varchar(50) NOT NULL,
	`disease` enum('dengue','malaria','influenza') NOT NULL,
	`mae` int,
	`rmse` int,
	`mape` int,
	`accuracy` int,
	`training_date` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `model_metrics_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `predictions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`region` varchar(100) NOT NULL,
	`disease` enum('dengue','malaria','influenza') NOT NULL,
	`prediction_date` timestamp NOT NULL,
	`forecasted_cases` int NOT NULL,
	`risk_level` enum('low','medium','high','critical') NOT NULL,
	`confidence` int,
	`model_version` varchar(50),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `predictions_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `weather_data` (
	`id` int AUTO_INCREMENT NOT NULL,
	`region` varchar(100) NOT NULL,
	`date` timestamp NOT NULL,
	`temperature` int,
	`humidity` int,
	`precipitation` int,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `weather_data_id` PRIMARY KEY(`id`)
);
