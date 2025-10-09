// Duplicate Detection Service
// This service handles the detection and management of duplicate job postings

export interface Job {
    id: string;
    date: string;
    category: string;
    companyName: string;
    jobTitle: string;
    jobUrl: string;
    jobDescription: string;
    createdBy?: 'user' | 'application_incharge';
    createdByUserId?: string;
    isFromURL?: boolean;
    trustWeight?: number;
    isDuplicate?: boolean;
    duplicateOf?: string;
    flaggedAt?: string;
}

export interface DuplicateResult {
    jobId: string;
    duplicateOf: string;
    confidence: number;
    similarityScore: number;
    matchingFields: string[];
    differences: string[];
}

export interface DuplicateGroup {
    id: string;
    confidence: number;
    jobs: Job[];
    detectedAt: string;
    status: 'pending' | 'resolved' | 'rejected';
    resolution?: {
        action: 'merged' | 'rejected' | 'flagged';
        mergedJobId?: string;
        resolvedBy: string;
        resolvedAt: string;
    };
}

export interface MergeOption {
    id: string;
    name: string;
    description: string;
    priority: 'application_incharge' | 'user' | 'manual';
}

class DuplicateDetectionService {
    private readonly SIMILARITY_THRESHOLD = 0.7;
    private readonly CONFIDENCE_THRESHOLD = 0.8;
    private readonly MAX_DESCRIPTION_LENGTH = 500;

    /**
     * Check for potential duplicates of a given job
     */
    async checkForDuplicates(job: Job, existingJobs: Job[]): Promise<DuplicateResult[]> {
        const duplicates: DuplicateResult[] = [];

        for (const existingJob of existingJobs) {
            if (existingJob.id === job.id) continue; // Skip self

            const similarityScore = this.calculateSimilarity(job, existingJob);
            
            if (similarityScore >= this.SIMILARITY_THRESHOLD) {
                const confidence = this.calculateConfidence(job, existingJob, similarityScore);
                
                if (confidence >= this.CONFIDENCE_THRESHOLD) {
                    const matchingFields = this.getMatchingFields(job, existingJob);
                    const differences = this.getDifferences(job, existingJob);

                    duplicates.push({
                        jobId: job.id,
                        duplicateOf: existingJob.id,
                        confidence,
                        similarityScore,
                        matchingFields,
                        differences
                    });
                }
            }
        }

        return duplicates.sort((a, b) => b.confidence - a.confidence);
    }

    /**
     * Calculate similarity score between two jobs
     */
    private calculateSimilarity(job1: Job, job2: Job): number {
        const weights = {
            companyName: 0.3,
            jobTitle: 0.4,
            jobDescription: 0.2,
            category: 0.1
        };

        let totalScore = 0;
        let totalWeight = 0;

        // Company name similarity
        const companySimilarity = this.calculateStringSimilarity(
            job1.companyName.toLowerCase(),
            job2.companyName.toLowerCase()
        );
        totalScore += companySimilarity * weights.companyName;
        totalWeight += weights.companyName;

        // Job title similarity
        const titleSimilarity = this.calculateStringSimilarity(
            job1.jobTitle.toLowerCase(),
            job2.jobTitle.toLowerCase()
        );
        totalScore += titleSimilarity * weights.jobTitle;
        totalWeight += weights.jobTitle;

        // Job description similarity
        const descriptionSimilarity = this.calculateStringSimilarity(
            this.normalizeDescription(job1.jobDescription),
            this.normalizeDescription(job2.jobDescription)
        );
        totalScore += descriptionSimilarity * weights.jobDescription;
        totalWeight += weights.jobDescription;

        // Category similarity
        const categorySimilarity = job1.category.toLowerCase() === job2.category.toLowerCase() ? 1 : 0;
        totalScore += categorySimilarity * weights.category;
        totalWeight += weights.category;

        return totalScore / totalWeight;
    }

    /**
     * Calculate confidence score based on similarity and additional factors
     */
    private calculateConfidence(job1: Job, job2: Job, similarityScore: number): number {
        let confidence = similarityScore;

        // Boost confidence if both jobs are from the same source
        if (job1.createdBy === job2.createdBy) {
            confidence += 0.1;
        }

        // Boost confidence if both jobs are from URLs
        if (job1.isFromURL && job2.isFromURL) {
            confidence += 0.05;
        }

        // Boost confidence if company names are very similar
        const companySimilarity = this.calculateStringSimilarity(
            job1.companyName.toLowerCase(),
            job2.companyName.toLowerCase()
        );
        if (companySimilarity > 0.9) {
            confidence += 0.1;
        }

        // Boost confidence if job titles are very similar
        const titleSimilarity = this.calculateStringSimilarity(
            job1.jobTitle.toLowerCase(),
            job2.jobTitle.toLowerCase()
        );
        if (titleSimilarity > 0.9) {
            confidence += 0.1;
        }

        return Math.min(confidence, 1.0);
    }

    /**
     * Calculate string similarity using Levenshtein distance
     */
    private calculateStringSimilarity(str1: string, str2: string): number {
        if (str1 === str2) return 1.0;
        if (str1.length === 0 || str2.length === 0) return 0.0;

        const matrix = Array(str2.length + 1).fill(null).map(() => Array(str1.length + 1).fill(null));

        for (let i = 0; i <= str1.length; i++) {
            matrix[0][i] = i;
        }

        for (let j = 0; j <= str2.length; j++) {
            matrix[j][0] = j;
        }

        for (let j = 1; j <= str2.length; j++) {
            for (let i = 1; i <= str1.length; i++) {
                const indicator = str1[i - 1] === str2[j - 1] ? 0 : 1;
                matrix[j][i] = Math.min(
                    matrix[j][i - 1] + 1,     // deletion
                    matrix[j - 1][i] + 1,     // insertion
                    matrix[j - 1][i - 1] + indicator // substitution
                );
            }
        }

        const maxLength = Math.max(str1.length, str2.length);
        return (maxLength - matrix[str2.length][str1.length]) / maxLength;
    }

    /**
     * Normalize job description for comparison
     */
    private normalizeDescription(description: string): string {
        return description
            .toLowerCase()
            .replace(/[^\w\s]/g, ' ') // Remove punctuation
            .replace(/\s+/g, ' ')     // Normalize whitespace
            .trim()
            .substring(0, this.MAX_DESCRIPTION_LENGTH);
    }

    /**
     * Get matching fields between two jobs
     */
    private getMatchingFields(job1: Job, job2: Job): string[] {
        const matches: string[] = [];

        if (job1.companyName.toLowerCase() === job2.companyName.toLowerCase()) {
            matches.push('Company Name');
        }

        if (job1.jobTitle.toLowerCase() === job2.jobTitle.toLowerCase()) {
            matches.push('Job Title');
        }

        if (job1.category.toLowerCase() === job2.category.toLowerCase()) {
            matches.push('Category');
        }

        const descSimilarity = this.calculateStringSimilarity(
            this.normalizeDescription(job1.jobDescription),
            this.normalizeDescription(job2.jobDescription)
        );
        if (descSimilarity > 0.8) {
            matches.push('Job Description');
        }

        return matches;
    }

    /**
     * Get differences between two jobs
     */
    private getDifferences(job1: Job, job2: Job): string[] {
        const differences: string[] = [];

        if (job1.companyName.toLowerCase() !== job2.companyName.toLowerCase()) {
            differences.push(`Company: "${job1.companyName}" vs "${job2.companyName}"`);
        }

        if (job1.jobTitle.toLowerCase() !== job2.jobTitle.toLowerCase()) {
            differences.push(`Title: "${job1.jobTitle}" vs "${job2.jobTitle}"`);
        }

        if (job1.category.toLowerCase() !== job2.category.toLowerCase()) {
            differences.push(`Category: "${job1.category}" vs "${job2.category}"`);
        }

        if (job1.createdBy !== job2.createdBy) {
            differences.push(`Created By: ${job1.createdBy} vs ${job2.createdBy}`);
        }

        if (job1.isFromURL !== job2.isFromURL) {
            differences.push(`Source: ${job1.isFromURL ? 'URL' : 'Manual'} vs ${job2.isFromURL ? 'URL' : 'Manual'}`);
        }

        return differences;
    }

    /**
     * Flag a job as a duplicate
     */
    async flagAsDuplicate(jobId: string, duplicateOf: string): Promise<void> {
        // In a real implementation, this would make an API call
        console.log(`Flagging job ${jobId} as duplicate of ${duplicateOf}`);
        
        // Simulate API call
        return new Promise((resolve) => {
            setTimeout(() => {
                resolve();
            }, 500);
        });
    }

    /**
     * Merge duplicate jobs into a single job
     */
    async mergeDuplicateJobs(jobIds: string[], mergeOption: MergeOption): Promise<Job> {
        // In a real implementation, this would make an API call
        console.log(`Merging jobs ${jobIds.join(', ')} with option: ${mergeOption.name}`);
        
        // Simulate API call
        return new Promise((resolve) => {
            setTimeout(() => {
                // Create a merged job (this would come from the API)
                const mergedJob: Job = {
                    id: `JOB-MERGED-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
                    date: new Date().toISOString(),
                    category: 'Technology', // This would be determined by the merge logic
                    companyName: 'Merged Company',
                    jobTitle: 'Merged Job Title',
                    jobUrl: 'https://example.com/merged-job',
                    jobDescription: 'This is a merged job description.',
                    createdBy: 'application_incharge',
                    createdByUserId: 'system',
                    isFromURL: false,
                    trustWeight: 0.95,
                    mergedFrom: jobIds,
                    mergedAt: new Date().toISOString(),
                    mergedBy: 'current_user'
                };
                resolve(mergedJob);
            }, 1000);
        });
    }

    /**
     * Group jobs into potential duplicate groups
     */
    async groupPotentialDuplicates(jobs: Job[]): Promise<DuplicateGroup[]> {
        const groups: DuplicateGroup[] = [];
        const processedJobs = new Set<string>();

        for (const job of jobs) {
            if (processedJobs.has(job.id)) continue;

            const duplicates = await this.checkForDuplicates(job, jobs);
            
            if (duplicates.length > 0) {
                const groupJobs = [job, ...duplicates.map(d => 
                    jobs.find(j => j.id === d.duplicateOf)!
                )].filter(Boolean);

                // Mark all jobs in this group as processed
                groupJobs.forEach(j => processedJobs.add(j.id));

                const group: DuplicateGroup = {
                    id: `DUPLICATE-GROUP-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
                    confidence: Math.max(...duplicates.map(d => d.confidence)),
                    jobs: groupJobs,
                    detectedAt: new Date().toISOString(),
                    status: 'pending'
                };

                groups.push(group);
            }
        }

        return groups.sort((a, b) => b.confidence - a.confidence);
    }

    /**
     * Get merge options for duplicate resolution
     */
    getMergeOptions(): MergeOption[] {
        return [
            {
                id: 'merge-option-1',
                name: 'Keep Application Incharge Version',
                description: 'Prioritize jobs created by Application Incharge (higher trust weight)',
                priority: 'application_incharge'
            },
            {
                id: 'merge-option-2',
                name: 'Keep User Version',
                description: 'Keep the original user-submitted job',
                priority: 'user'
            },
            {
                id: 'merge-option-3',
                name: 'Manual Merge',
                description: 'Manually combine information from both jobs',
                priority: 'manual'
            }
        ];
    }

    /**
     * Calculate detection statistics
     */
    calculateDetectionStats(duplicateGroups: DuplicateGroup[]): {
        totalDuplicates: number;
        resolvedToday: number;
        averageConfidence: number;
        falsePositiveRate: number;
    } {
        const today = new Date().toDateString();
        const resolvedToday = duplicateGroups.filter(group => 
            group.resolution && 
            new Date(group.resolution.resolvedAt).toDateString() === today
        ).length;

        const averageConfidence = duplicateGroups.length > 0 
            ? duplicateGroups.reduce((sum, group) => sum + group.confidence, 0) / duplicateGroups.length * 100
            : 0;

        // Mock false positive rate (in real implementation, this would be calculated based on user feedback)
        const falsePositiveRate = 12.5;

        return {
            totalDuplicates: duplicateGroups.length,
            resolvedToday,
            averageConfidence: Math.round(averageConfidence * 10) / 10,
            falsePositiveRate
        };
    }
}

// Export singleton instance
export const duplicateDetectionService = new DuplicateDetectionService();
export default duplicateDetectionService;
