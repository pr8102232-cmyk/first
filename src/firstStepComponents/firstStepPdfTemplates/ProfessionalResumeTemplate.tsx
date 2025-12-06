import React from 'react';
import { Document, Page, Text, View, StyleSheet, Link } from '@react-pdf/renderer';

// Define professional styles with enhanced LaTeX-quality typography
const styles = StyleSheet.create({
  page: {
    padding: '0.6in',
    paddingTop: '0.5in',
    paddingBottom: '0.5in',
    backgroundColor: '#ffffff',
    fontFamily: 'Helvetica',
    fontSize: 10,
    color: '#1a1a1a',
    lineHeight: 1.4,
  },
  
  // Header section - Enhanced
  header: {
    textAlign: 'center',
    marginBottom: 18,
    borderBottom: '1.5pt solid #e5e7eb',
    paddingBottom: 12,
  },
  name: {
    fontSize: 26,
    fontWeight: 700,
    marginBottom: 12,
    letterSpacing: -0.5,
    color: '#111827',
  },
  contactInfo: {
    fontSize: 9.5,
    display: 'flex',
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 6,
    marginTop: 8,
    color: '#4b5563',
  },
  contactItem: {
    marginHorizontal: 4,
  },
  contactSeparator: {
    color: '#d1d5db',
    marginHorizontal: 2,
  },
  
  // Section styles - Enhanced
  section: {
    marginBottom: 14,
  },
  sectionTitle: {
    fontSize: 11.5,
    fontWeight: 700,
    color: '#1f2937',
    marginBottom: 8,
    borderBottom: '2pt solid #3b82f6',
    paddingBottom: 3,
    paddingLeft: 2,
    textTransform: 'uppercase',
    letterSpacing: 1.2,
  },
  
  // Professional Summary - Enhanced
  summaryText: {
    fontSize: 10,
    lineHeight: 1.5,
    textAlign: 'justify',
    color: '#374151',
    letterSpacing: 0.1,
  },
  
  // Experience styles - Enhanced
  experienceItem: {
    marginBottom: 11,
    paddingBottom: 8,
    borderBottom: '0.5pt solid #f3f4f6',
  },
  jobHeader: {
    display: 'flex',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 4,
  },
  jobTitle: {
    fontSize: 11.5,
    fontWeight: 700,
    color: '#111827',
    letterSpacing: 0.1,
  },
  company: {
    fontSize: 10,
    color: '#6b7280',
    marginTop: 2,
    fontWeight: 600,
  },
  duration: {
    fontSize: 9.5,
    color: '#9ca3af',
    fontStyle: 'italic',
    textAlign: 'right',
  },
  bulletList: {
    marginTop: 5,
    marginLeft: 16,
  },
  bulletItem: {
    display: 'flex',
    flexDirection: 'row',
    marginBottom: 4,
    alignItems: 'flex-start',
  },
  bullet: {
    width: 10,
    fontSize: 9,
    color: '#3b82f6',
    marginTop: 1,
    fontFamily: 'Helvetica-Bold',
  },
  bulletText: {
    flex: 1,
    fontSize: 9.5,
    lineHeight: 1.45,
    color: '#374151',
    letterSpacing: 0.1,
  },
  
  // Projects styles - Enhanced
  projectItem: {
    marginBottom: 10,
    paddingBottom: 7,
    borderBottom: '0.5pt solid #f3f4f6',
  },
  projectHeader: {
    display: 'flex',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 3,
  },
  projectName: {
    fontSize: 11,
    fontWeight: 700,
    color: '#111827',
    letterSpacing: 0.1,
  },
  projectTech: {
    fontSize: 9,
    color: '#6b7280',
    fontStyle: 'italic',
    marginTop: 1,
  },
  projectDuration: {
    fontSize: 9,
    color: '#9ca3af',
    textAlign: 'right',
  },
  
  // Education styles - Enhanced
  educationItem: {
    marginBottom: 9,
    paddingBottom: 7,
    borderBottom: '0.5pt solid #f3f4f6',
  },
  degree: {
    fontSize: 11,
    fontWeight: 700,
    color: '#111827',
    letterSpacing: 0.1,
  },
  institution: {
    fontSize: 10,
    color: '#6b7280',
    marginTop: 2,
    fontWeight: 600,
  },
  educationDetails: {
    fontSize: 9.5,
    color: '#9ca3af',
    marginTop: 2,
  },
  
  // Skills styles - Enhanced
  skillsContainer: {
    display: 'flex',
    flexDirection: 'column',
    gap: 5,
    backgroundColor: '#f9fafb',
    padding: 10,
    borderRadius: 4,
  },
  skillCategory: {
    display: 'flex',
    flexDirection: 'row',
    marginBottom: 4,
    alignItems: 'flex-start',
  },
  skillLabel: {
    fontSize: 9.5,
    fontWeight: 700,
    width: 110,
    color: '#374151',
    letterSpacing: 0.3,
  },
  skillValue: {
    fontSize: 9.5,
    flex: 1,
    lineHeight: 1.4,
    color: '#4b5563',
  },
  
  // Achievements styles - Enhanced
  achievementItem: {
    marginBottom: 7,
    paddingBottom: 5,
    borderBottom: '0.5pt solid #f9fafb',
  },
  achievementTitle: {
    fontSize: 10,
    fontWeight: 700,
    color: '#111827',
    letterSpacing: 0.1,
  },
  achievementOrg: {
    fontSize: 9,
    color: '#6b7280',
    marginTop: 1,
  },
  achievementDesc: {
    fontSize: 9,
    marginTop: 2,
    lineHeight: 1.4,
    color: '#4b5563',
  },
  
  // Certifications - Enhanced (matching experience style)
  certificationItem: {
    marginBottom: 11,
    paddingBottom: 8,
    borderBottom: '0.5pt solid #f3f4f6',
  },
  certificationHeader: {
    display: 'flex',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 4,
  },
  certificationName: {
    fontSize: 11.5,
    fontWeight: 700,
    color: '#111827',
    letterSpacing: 0.1,
  },
  certificationIssuer: {
    fontSize: 10,
    color: '#6b7280',
    marginTop: 2,
    fontWeight: 600,
  },
  certificationDate: {
    fontSize: 9.5,
    color: '#9ca3af',
    fontStyle: 'italic',
    textAlign: 'right',
  },
  
  // Additional info - Enhanced
  additionalSection: {
    display: 'flex',
    flexDirection: 'row',
    marginBottom: 4,
  },
  additionalLabel: {
    fontSize: 9.5,
    fontWeight: 700,
    width: 100,
    color: '#374151',
    letterSpacing: 0.2,
  },
  additionalValue: {
    fontSize: 9.5,
    flex: 1,
    color: '#4b5563',
    lineHeight: 1.4,
  },
  
  link: {
    color: '#3b82f6',
    textDecoration: 'underline',
    textDecorationColor: '#93c5fd',
  },
  
  // Page number
  pageNumber: {
    position: 'absolute',
    fontSize: 8,
    bottom: 20,
    right: 30,
    color: '#9ca3af',
  },
});

interface ContactInfo {
  phone?: string;
  email?: string;
  location?: string;
  linkedin?: string;
  github?: string;
  portfolio?: string;
  website?: string;
}

interface Education {
  degree: string;
  institution: string;
  location?: string;
  duration: string;
  cgpa?: string;
  gpa?: string;
  achievements?: string[];
}

interface Experience {
  title: string;
  company: string;
  location?: string;
  duration: string;
  type?: string;
  achievements: string[];
}

interface Project {
  name: string;
  technologies: string;
  duration?: string;
  description: string[];
  githubUrl?: string;
  liveUrl?: string;
}

interface TechnicalSkills {
  languages?: string[];
  frameworks?: string[];
  developerTools?: string[];
  databases?: string[];
  cloudPlatforms?: string[];
  concepts?: string[];
}

interface Achievement {
  title: string;
  organization: string;
  date?: string;
  description: string;
  certificateUrl?: string;
}

interface Certification {
  name: string;
  issuer: string;
  date: string;
  credentialUrl?: string;
}

interface AdditionalInfo {
  problemsSolved?: string;
  coursework?: string[];
  languages?: string[];
  interests?: string[];
}

export interface ResumeData {
  contactInfo: ContactInfo;
  summary: string;
  education?: Education[];
  experience?: Experience[];
  projects?: Project[];
  technicalSkills?: TechnicalSkills;
  achievements?: Achievement[];
  certifications?: Certification[];
  additionalInfo?: AdditionalInfo;
  candidateName?: string;
}

// Text sanitization for special characters - AGGRESSIVE for PDF encoding safety
const sanitizeText = (text: string | undefined | null): string => {
  if (!text) return '';
  
  // Convert to string if needed
  const str = String(text);
  
  // Step 1: Replace special characters with ASCII equivalents
  let sanitized = str
    // Quotes
    .replace(/[\u2018\u2019\u201A\u201B]/g, "'") // Smart single quotes
    .replace(/[\u201C\u201D\u201E\u201F]/g, '"') // Smart double quotes
    .replace(/[\u2032]/g, "'") // Prime
    .replace(/[\u2033]/g, '"') // Double prime
    // Dashes and hyphens
    .replace(/[\u2010\u2011\u2012\u2013\u2014\u2015]/g, '-') // All types of dashes
    .replace(/[\u2212]/g, '-') // Minus sign
    // Spaces
    .replace(/[\u00A0\u2000-\u200B\u202F\u205F\u3000]/g, ' ') // Non-breaking and various spaces
    // Ellipsis
    .replace(/[\u2026]/g, '...') // Ellipsis
    // Bullets and symbols
    .replace(/[\u2022\u2023\u25CF\u25E6\u2043]/g, '*') // Bullet points to asterisk
    .replace(/[\u00B7]/g, '*') // Middle dot
    .replace(/[\u00B0]/g, ' degrees') // Degree symbol
    .replace(/[\u00A9]/g, '(c)') // Copyright
    .replace(/[\u00AE]/g, '(R)') // Registered
    .replace(/[\u2122]/g, '(TM)') // Trademark
    .replace(/[\u00D7]/g, 'x') // Multiplication sign
    .replace(/[\u00F7]/g, '/') // Division sign
    .replace(/[\u00B1]/g, '+/-') // Plus-minus
    // Accented lowercase vowels
    .replace(/[àáâãäåāăąǎǻ]/g, 'a')
    .replace(/[èéêëēĕėęě]/g, 'e')
    .replace(/[ìíîïĩīĭįı]/g, 'i')
    .replace(/[òóôõöøōŏőǿ]/g, 'o')
    .replace(/[ùúûüũūŭůűų]/g, 'u')
    .replace(/[ýÿŷ]/g, 'y')
    // Accented uppercase vowels
    .replace(/[ÀÁÂÃÄÅĀĂĄǍǺ]/g, 'A')
    .replace(/[ÈÉÊËĒĔĖĘĚ]/g, 'E')
    .replace(/[ÌÍÎÏĨĪĬĮI]/g, 'I')
    .replace(/[ÒÓÔÕÖØŌŎŐǾ]/g, 'O')
    .replace(/[ÙÚÛÜŨŪŬŮŰŲ]/g, 'U')
    .replace(/[ÝŶŸ]/g, 'Y')
    // Other accented letters
    .replace(/[ñń]/g, 'n')
    .replace(/[ÑŃ]/g, 'N')
    .replace(/[çćĉċč]/g, 'c')
    .replace(/[ÇĆĈĊČ]/g, 'C')
    .replace(/[ß]/g, 'ss')
    .replace(/[æ]/g, 'ae')
    .replace(/[Æ]/g, 'AE')
    .replace(/[œ]/g, 'oe')
    .replace(/[Œ]/g, 'OE')
    .replace(/[ðþ]/g, 'd')
    .replace(/[ÐÞ]/g, 'D')
    .replace(/[ł]/g, 'l')
    .replace(/[Ł]/g, 'L')
    // Remove control characters
    .replace(/[\x00-\x1F\x7F-\x9F]/g, '')
    // Remove zero-width characters
    .replace(/[\u200B-\u200D\uFEFF]/g, '');
  
  // Step 2: Keep ONLY printable ASCII characters (space through tilde)
  // This is the most aggressive step - only allows characters 32-126
  sanitized = sanitized.replace(/[^\x20-\x7E]/g, '');
  
  // Step 3: Clean up any multiple spaces and trim
  sanitized = sanitized.replace(/\s+/g, ' ').trim();
  
  return sanitized;
};

const ProfessionalResumeTemplate: React.FC<{ data: ResumeData }> = ({ data }) => {
  const {
    contactInfo,
    summary,
    education,
    experience,
    projects,
    technicalSkills,
    achievements,
    certifications,
    additionalInfo,
    candidateName,
  } = data;

  // Helper function to check if string has content
  const hasContent = (str: string | undefined | null): boolean => {
    return !!str && sanitizeText(str).trim().length > 0;
  };

  return (
    <Document>
      <Page size="A4" style={styles.page} wrap>
        {/* Header - Enhanced */}
        <View style={styles.header}>
          <Text style={styles.name}>{sanitizeText(candidateName || 'Professional Resume')}</Text>
          <View style={styles.contactInfo}>
            {hasContent(contactInfo.email) && <Text style={styles.contactItem}>{sanitizeText(contactInfo.email)}</Text>}
            {hasContent(contactInfo.email) && hasContent(contactInfo.phone) && <Text style={styles.contactSeparator}>|</Text>}
            {hasContent(contactInfo.phone) && <Text style={styles.contactItem}>{sanitizeText(contactInfo.phone)}</Text>}
            {(hasContent(contactInfo.email) || hasContent(contactInfo.phone)) && hasContent(contactInfo.location) && <Text style={styles.contactSeparator}>|</Text>}
            {hasContent(contactInfo.location) && <Text style={styles.contactItem}>{sanitizeText(contactInfo.location)}</Text>}
          </View>
          {(contactInfo.linkedin || contactInfo.github || contactInfo.portfolio) && (
            <View style={styles.contactInfo}>
              {contactInfo.linkedin && (
                <Link src={contactInfo.linkedin} style={[styles.contactItem, styles.link]}>
                  <Text>LinkedIn</Text>
                </Link>
              )}
              {contactInfo.linkedin && contactInfo.github && <Text style={styles.contactSeparator}>|</Text>}
              {contactInfo.github && (
                <Link src={contactInfo.github} style={[styles.contactItem, styles.link]}>
                  <Text>GitHub</Text>
                </Link>
              )}
              {(contactInfo.linkedin || contactInfo.github) && contactInfo.portfolio && <Text style={styles.contactSeparator}>|</Text>}
              {contactInfo.portfolio && (
                <Link src={contactInfo.portfolio} style={[styles.contactItem, styles.link]}>
                  <Text>Portfolio</Text>
                </Link>
              )}
            </View>
          )}
        </View>

        {/* Professional Summary */}
        {summary && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Professional Summary</Text>
            <Text style={styles.summaryText}>{sanitizeText(summary)}</Text>
          </View>
        )}

        {/* Technical Skills */}
        {technicalSkills && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Technical Skills</Text>
            <View style={styles.skillsContainer}>
              {technicalSkills.languages && technicalSkills.languages.length > 0 && (() => {
                const filtered = technicalSkills.languages.filter(s => hasContent(s)).map(sanitizeText);
                return filtered.length > 0 && (
                  <View style={styles.skillCategory}>
                    <Text style={styles.skillLabel}>Languages:</Text>
                    <Text style={styles.skillValue}>{filtered.join(', ')}</Text>
                  </View>
                );
              })()}
              {technicalSkills.frameworks && technicalSkills.frameworks.length > 0 && (() => {
                const filtered = technicalSkills.frameworks.filter(s => hasContent(s)).map(sanitizeText);
                return filtered.length > 0 && (
                  <View style={styles.skillCategory}>
                    <Text style={styles.skillLabel}>Frameworks:</Text>
                    <Text style={styles.skillValue}>{filtered.join(', ')}</Text>
                  </View>
                );
              })()}
              {technicalSkills.developerTools && technicalSkills.developerTools.length > 0 && (() => {
                const filtered = technicalSkills.developerTools.filter(s => hasContent(s)).map(sanitizeText);
                return filtered.length > 0 && (
                  <View style={styles.skillCategory}>
                    <Text style={styles.skillLabel}>Developer Tools:</Text>
                    <Text style={styles.skillValue}>{filtered.join(', ')}</Text>
                  </View>
                );
              })()}
              {technicalSkills.databases && technicalSkills.databases.length > 0 && (() => {
                const filtered = technicalSkills.databases.filter(s => hasContent(s)).map(sanitizeText);
                return filtered.length > 0 && (
                  <View style={styles.skillCategory}>
                    <Text style={styles.skillLabel}>Databases:</Text>
                    <Text style={styles.skillValue}>{filtered.join(', ')}</Text>
                  </View>
                );
              })()}
              {technicalSkills.cloudPlatforms && technicalSkills.cloudPlatforms.length > 0 && (() => {
                const filtered = technicalSkills.cloudPlatforms.filter(s => hasContent(s)).map(sanitizeText);
                return filtered.length > 0 && (
                  <View style={styles.skillCategory}>
                    <Text style={styles.skillLabel}>Cloud Platforms:</Text>
                    <Text style={styles.skillValue}>{filtered.join(', ')}</Text>
                  </View>
                );
              })()}
              {technicalSkills.concepts && technicalSkills.concepts.length > 0 && (() => {
                const filtered = technicalSkills.concepts.filter(s => hasContent(s)).map(sanitizeText);
                return filtered.length > 0 && (
                  <View style={styles.skillCategory}>
                    <Text style={styles.skillLabel}>Concepts:</Text>
                    <Text style={styles.skillValue}>{filtered.join(', ')}</Text>
                  </View>
                );
              })()}
            </View>
          </View>
        )}

        {/* Professional Experience */}
        {experience && experience.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Professional Experience</Text>
            {experience.map((exp, index) => {
              // Filter out empty achievements
              const validAchievements = exp.achievements?.filter(a => hasContent(a)) || [];
              
              return (
                <View key={index} style={styles.experienceItem}>
                  <View style={styles.jobHeader}>
                    <View>
                      <Text style={styles.jobTitle}>{sanitizeText(exp.title)}</Text>
                      <Text style={styles.company}>
                        {[
                          sanitizeText(exp.company),
                          exp.location && hasContent(exp.location) ? sanitizeText(exp.location) : null,
                          exp.type && hasContent(exp.type) ? sanitizeText(exp.type) : null
                        ].filter(Boolean).join(' | ')}
                      </Text>
                    </View>
                    <Text style={styles.duration}>{sanitizeText(exp.duration)}</Text>
                  </View>
                  {validAchievements.length > 0 && (
                    <View style={styles.bulletList}>
                      {validAchievements.map((achievement, idx) => (
                        <View key={idx} style={styles.bulletItem}>
                          <Text style={styles.bullet}>-</Text>
                          <Text style={styles.bulletText}>{sanitizeText(achievement)}</Text>
                        </View>
                      ))}
                    </View>
                  )}
                </View>
              );
            })}
          </View>
        )}

        {/* Projects */}
        {projects && projects.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Projects</Text>
            {projects.map((project, index) => {
              // Filter out empty descriptions
              const validDescriptions = project.description?.filter(d => hasContent(d)) || [];
              
              return (
                <View key={index} style={styles.projectItem}>
                  <View style={styles.projectHeader}>
                    <View>
                      <Text style={styles.projectName}>{sanitizeText(project.name)}</Text>
                      {hasContent(project.technologies) && (
                        <Text style={styles.projectTech}>{sanitizeText(project.technologies)}</Text>
                      )}
                    </View>
                    {project.duration && hasContent(project.duration) && (
                      <Text style={styles.projectDuration}>{sanitizeText(project.duration)}</Text>
                    )}
                  </View>
                  {validDescriptions.length > 0 && (
                    <View style={styles.bulletList}>
                      {validDescriptions.map((desc, idx) => (
                        <View key={idx} style={styles.bulletItem}>
                          <Text style={styles.bullet}>-</Text>
                          <Text style={styles.bulletText}>{sanitizeText(desc)}</Text>
                        </View>
                      ))}
                    </View>
                  )}
                  {(project.githubUrl || project.liveUrl) && (
                    <View style={{ marginLeft: 15, marginTop: 2, flexDirection: 'row' }}>
                      {project.githubUrl && (
                        <Link src={project.githubUrl} style={[styles.link, { fontSize: 9 }]}>
                          <Text>GitHub Repository</Text>
                        </Link>
                      )}
                      {project.githubUrl && project.liveUrl && (
                        <Text style={{ fontSize: 9, marginHorizontal: 4 }}> | </Text>
                      )}
                      {project.liveUrl && (
                        <Link src={project.liveUrl} style={[styles.link, { fontSize: 9 }]}>
                          <Text>Live Demo</Text>
                        </Link>
                      )}
                    </View>
                  )}
                </View>
              );
            })}
          </View>
        )}

        {/* Education */}
        {education && education.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Education</Text>
            {education.map((edu, index) => {
              // Filter out empty achievements
              const validAchievements = edu.achievements?.filter(a => hasContent(a)) || [];
              
              return (
                <View key={index} style={styles.educationItem}>
                  <Text style={styles.degree}>{sanitizeText(edu.degree)}</Text>
                  <Text style={styles.institution}>
                    {[
                      sanitizeText(edu.institution),
                      edu.location && hasContent(edu.location) ? sanitizeText(edu.location) : null
                    ].filter(Boolean).join(' | ')}
                  </Text>
                  <Text style={styles.educationDetails}>
                    {[
                      sanitizeText(edu.duration),
                      edu.cgpa && hasContent(edu.cgpa) ? `CGPA: ${sanitizeText(edu.cgpa)}` : null,
                      edu.gpa && hasContent(edu.gpa) ? `GPA: ${sanitizeText(edu.gpa)}` : null
                    ].filter(Boolean).join(' | ')}
                  </Text>
                  {validAchievements.length > 0 && (
                    <View style={styles.bulletList}>
                      {validAchievements.map((achievement, idx) => (
                        <View key={idx} style={styles.bulletItem}>
                          <Text style={styles.bullet}>-</Text>
                          <Text style={styles.bulletText}>{sanitizeText(achievement)}</Text>
                        </View>
                      ))}
                    </View>
                  )}
                </View>
              );
            })}
          </View>
        )}

        {/* Achievements */}
        {achievements && achievements.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Achievements</Text>
            {achievements.map((achievement, index) => (
              <View key={index} style={styles.achievementItem}>
                <Text style={styles.achievementTitle}>
                  {[
                    sanitizeText(achievement.title),
                    achievement.date && hasContent(achievement.date) ? sanitizeText(achievement.date) : null
                  ].filter(Boolean).join(' | ')}
                </Text>
                <Text style={styles.achievementOrg}>{sanitizeText(achievement.organization)}</Text>
                {achievement.description && hasContent(achievement.description) && (
                  <Text style={styles.achievementDesc}>{sanitizeText(achievement.description)}</Text>
                )}
              </View>
            ))}
          </View>
        )}

        {/* Certifications - Matching experience style */}
        {certifications && certifications.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Certifications</Text>
            {certifications.map((cert, index) => (
              <View key={index} style={styles.certificationItem}>
                <View style={styles.certificationHeader}>
                  <View>
                    <Text style={styles.certificationName}>{sanitizeText(cert.name)}</Text>
                    {hasContent(cert.issuer) && (
                      <Text style={styles.certificationIssuer}>
                        {[
                          sanitizeText(cert.issuer),
                          cert.credentialUrl && hasContent(cert.credentialUrl) ? 'View Credential' : null
                        ].filter(Boolean).join(' | ')}
                      </Text>
                    )}
                  </View>
                  {cert.date && hasContent(cert.date) && (
                    <Text style={styles.certificationDate}>{sanitizeText(cert.date)}</Text>
                  )}
                </View>
                {cert.credentialUrl && hasContent(cert.credentialUrl) && (
                  <View style={{ marginLeft: 0, marginTop: 2 }}>
                    <Link src={cert.credentialUrl} style={[styles.link, { fontSize: 9 }]}>
                      <Text>View Credential</Text>
                    </Link>
                  </View>
                )}
              </View>
            ))}
          </View>
        )}

        {/* Additional Information */}
        {additionalInfo && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Additional Information</Text>
            {additionalInfo.problemsSolved && hasContent(additionalInfo.problemsSolved) && (
              <View style={styles.additionalSection}>
                <Text style={styles.additionalLabel}>Coding:</Text>
                <Text style={styles.additionalValue}>{sanitizeText(additionalInfo.problemsSolved)}</Text>
              </View>
            )}
            {additionalInfo.coursework && additionalInfo.coursework.length > 0 && (() => {
              const filtered = additionalInfo.coursework.filter(c => hasContent(c)).map(sanitizeText);
              return filtered.length > 0 && (
                <View style={styles.additionalSection}>
                  <Text style={styles.additionalLabel}>Coursework:</Text>
                  <Text style={styles.additionalValue}>{filtered.join(', ')}</Text>
                </View>
              );
            })()}
            {additionalInfo.languages && additionalInfo.languages.length > 0 && (() => {
              const filtered = additionalInfo.languages.filter(l => hasContent(l)).map(sanitizeText);
              return filtered.length > 0 && (
                <View style={styles.additionalSection}>
                  <Text style={styles.additionalLabel}>Languages:</Text>
                  <Text style={styles.additionalValue}>{filtered.join(', ')}</Text>
                </View>
              );
            })()}
            {additionalInfo.interests && additionalInfo.interests.length > 0 && (() => {
              const filtered = additionalInfo.interests.filter(i => hasContent(i)).map(sanitizeText);
              return filtered.length > 0 && (
                <View style={styles.additionalSection}>
                  <Text style={styles.additionalLabel}>Interests:</Text>
                  <Text style={styles.additionalValue}>{filtered.join(', ')}</Text>
                </View>
              );
            })()}
          </View>
        )}
      </Page>
    </Document>
  );
};

export default ProfessionalResumeTemplate;

