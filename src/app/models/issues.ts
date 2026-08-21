export enum Priority {
	LOW = 'LOW',
	MEDIUM = 'MEDIUM',
	HIGH = 'HIGH'
}

export enum Status {
	TODO = 'TODO',
	DEVELOPMENT = 'DEVELOPMENT',
	TESTING = 'TESTING',
	COMPLETED = 'COMPLETED'
}

export enum Type {
	BUG = 'BUG',
	FEATURE = 'FEATURE',
	TASK = 'TASK'
}

export class Issues {
	issueId!: number;
	assignee!: number;
	createdOn!: string;
	lastUpdated!: string | null;
	project!: number;
	description!: string;
	summary!: string;
	priority!: Priority;
	status!: Status;
	createdBy!: number;
	sprint!: string;
	storyPoint!: number;
	tags!: string | null;
	type!: Type;
}
