# St Albans Bin Collection Calendar Sync

This project provides a script to automatically synchronise your St Albans bin collection schedule with a Google Calendar. It queries the St Albans District Council NoticeBoard API for upcoming collections and creates Calendar events for 10:00 PM the night before you need to take the bins out.

## Features
- **Shared Calendar Support:** Automatically adds the events to a specified shared Google Calendar so everyone in the household gets notified.
- **Dynamic Grouping:** Groups multiple bins (e.g., "Refuse, Food") into a single, clean calendar event.
- **Smart Shift Handling:** Keeps track of the most recent officially completed collection. If the Council's schedule dynamically changes (shifting a day back, or cancelling a collection), the script automatically removes the invalid future events and creates the correct ones, while safely keeping all successful historical collections intact.

## Files
- `bin_collection.js`: The Google Apps Script code that handles querying the API, logic, and Calendar sync.
- `poc_request.py`: A Python proof-of-concept showing how to interact with the underlying NoticeBoard web service.

---

## Deployment Steps

To run this script automatically without needing a server, you can deploy it as a free Google Apps Script:

1. **Create an Apps Script Project**
   Go to [script.google.com](https://script.google.com/) (using your Google account) and click **"New project"**.

2. **Add the Code**
   Copy the entire contents of `bin_collection.js` from this repository and paste it into the `Code.gs` editor, replacing the empty default function.

3. **Configure the Script**
   Update the variables at the top of the script:
   - `CALENDAR_ID`: The ID of the Calendar you want to use. (You can find this in Google Calendar -> Settings -> Integrate calendar -> Calendar ID. It will look like `[random_string]@group.calendar.google.com` or your email address).
   - `UPRN`: (Optional) Update the Unique Property Reference Number if you need to fetch dates for a different property in the St Albans district.

4. **Initial Authorization**
   - Click the **"Run"** button at the top of the editor.
   - Google will warn you that the script needs authorization to modify your calendars and connect to an external service.
   - Click "Review Permissions", select your Google account, click "Advanced", and proceed to grant the permissions.
   - The script will execute and populate your calendar with the upcoming collections.

5. **Set up Automated Daily Sync**
   - In the Apps Script sidebar on the left, click the **Clock Icon** ("Triggers").
   - Click **"Add Trigger"** in the bottom right corner.
   - Configure it as follows:
     - **Function to run:** `checkBinCollections`
     - **Event source:** `Time-driven`
     - **Type of time based trigger:** `Day timer`
     - **Time of day:** Choose a morning slot, e.g., `6am to 7am`.
   - Click **Save**.

The script will now run automatically every morning, ensuring your calendar accurately reflects the current St Albans bin collection schedule!
