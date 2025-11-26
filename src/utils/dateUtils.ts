/** 
 * Converts a date to BST (British Summer Time) ISO timestamp string
 * This ensures all timestamps sent to the backend are in BST timezone
 * 
 * Based on the user's example approach, but more reliable:
 * - Takes a date (Date object or YYYY-MM-DD string)
 * - Converts it to BST timezone representation
 * - Returns full ISO timestamp string
 * 
 * @param date - Date object or YYYY-MM-DD string
 * @returns ISO timestamp string in BST timezone (e.g., "2024-01-15T11:00:00.000Z" for 12:00 BST)
 */
export const dateToBSTISO = (date: Date | string): string => {
  let dateObj: Date;
  
  // Handle string input (YYYY-MM-DD format)
  if (typeof date === 'string') {
    
    // Parse the date string and create a Date object
    const [year, month, day] = date.split('-').map(Number);
    dateObj = new Date(year, month - 1, day);
  } else {
    dateObj = new Date(date);
  }
  
  // Get the date in BST timezone using toLocaleString
  // This gives us the date/time as it would be in Europe/London timezone
  const bstDateString = dateObj.toLocaleString("en-GB", { 
    timeZone: "Europe/London",
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false
  });
  
  // Parse the BST date string
  // Format: "DD/MM/YYYY, HH:mm:ss"
  const [datePart, timePart] = bstDateString.split(', ');
  const [day, month, year] = datePart.split('/').map(Number);
  const [hour, minute, second] = timePart.split(':').map(Number);
  
// Create a date object representing this exact time in BST
//   We need to create it in UTC but representing the BST time
//   The trick: create a date string and let JavaScript handle the conversion
//   But we need to account for the BST offset
  
  // Get the actual BST offset for this specific date
  // Create a test date to determine if we're in BST (UTC+1) or GMT (UTC+0)
  const testDate = new Date(`${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}T12:00:00`);
  const bstOffset = testDate.toLocaleString("en-GB", { 
    timeZone: "Europe/London",
    timeZoneName: "short"
  }).includes('BST') ? 1 : 0;
  
  // Create UTC date that represents the BST time
  // If it's 12:00 BST and BST is UTC+1, then 12:00 BST = 11:00 UTC
  const utcHour = hour - bstOffset;
  const utcDate = new Date(Date.UTC(year, month - 1, day, utcHour, minute, second, 0));
  
  return utcDate.toISOString();
};

/**
 * Simplified and more reliable version: Converts date to BST ISO timestamp at noon
 * Uses noon (12:00:00) BST as the standard time for all dates
 * This is the recommended function to use for job date inserts
 * 
 * @param date - Date object or YYYY-MM-DD string
 * @returns ISO timestamp string representing noon BST
 */
export const dateToBSTISOAtNoon = (date: Date | string): string => {
  let year: number, month: number, day: number;
  
  // Handle string input (YYYY-MM-DD format)
  if (typeof date === 'string') {
    [year, month, day] = date.split('-').map(Number);
  } else {
    year = date.getFullYear();
    month = date.getMonth() + 1;
    day = date.getDate();
  }
  
  // Format date as YYYY-MM-DD
  const dateString = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
  
  // Determine if this date is in BST (last Sunday in March to last Sunday in October)
  // For simplicity, we'll check the offset for this specific date
  const testDate = new Date(`${dateString}T12:00:00`);
  const bstInfo = testDate.toLocaleString("en-GB", { 
    timeZone: "Europe/London",
    timeZoneName: "short"
  });
  
  // BST is UTC+1, GMT is UTC+0
  const isBST = bstInfo.includes('BST');
  const offset = isBST ? 1 : 0;
  
  // Create UTC date representing 12:00 BST/GMT
  // 12:00 BST = 11:00 UTC, 12:00 GMT = 12:00 UTC
  const utcHour = 12 - offset;
  const utcDate = new Date(Date.UTC(year, month - 1, day, utcHour, 0, 0, 0));
  
  return utcDate.toISOString();
};

