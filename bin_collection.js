/**
 * St Albans Bin Collection Calendar Sync
 * 
 * Instructions:
 * 1. Open Google Apps Script (script.google.com) and create a new project.
 * 2. Paste this code into Code.gs (replacing the default empty function).
 * 3. Update the CALENDAR_ID variable below with the ID of your shared calendar.
 *    (You can find it in Google Calendar Settings -> Integrate calendar -> Calendar ID).
 * 4. Update the UPRN if you move or need another property's collection.
 * 5. Set up a daily trigger:
 *    - Click the clock icon ("Triggers") on the left sidebar
 *    - Click "Add Trigger" on the bottom right
 *    - Choose which function to run: checkBinCollections
 *    - Select event source: Time-driven
 *    - Select type of time based trigger: Day timer
 *    - Select time of day: e.g., 6am to 7am
 *    - Save!
 */

const UPRN = 1234; // REPLACE WITH YOUR UPRN
const CALENDAR_ID = 'your_shared_calendar_id@group.calendar.google.com';
const ENDPOINT_URI = "https://gis.stalbans.gov.uk/NoticeBoard9/VeoliaProxy.NoticeBoard.asmx/GetServicesByUprnAndNoticeBoard";

function checkBinCollections() {
    const options = {
        'method': 'post',
        'contentType': 'application/json',
        'payload': JSON.stringify({
            "uprn": UPRN,
            "noticeBoard": "default"
        })
    };

    let response;
    try {
        response = UrlFetchApp.fetch(ENDPOINT_URI, options);
    } catch (e) {
        Logger.log("Error fetching data: " + e.toString());
        return;
    }

    const data = JSON.parse(response.getContentText());
    if (!data || !data.d) {
        Logger.log("Invalid response format.");
        return;
    }

    // Group bins by next collection date and track the latest 'Last' date
    const collectionsByDate = {};
    let maxLastDateMs = 0;

    data.d.forEach(service => {
        if (service.ServiceHeaders && service.ServiceHeaders.length > 0) {
            const nextDateStr = service.ServiceHeaders[0].Next;
            const lastDateStr = service.ServiceHeaders[0].Last;
            if (!nextDateStr) return;

            // Track the most recent 'Last' collection date
            if (lastDateStr) {
                const lastDate = new Date(lastDateStr);
                if (lastDate.getTime() > maxLastDateMs) {
                    maxLastDateMs = lastDate.getTime();
                }
            }

            // The date string looks like '2026-04-24T07:00:00+01:00'
            const dateKey = nextDateStr.substring(0, 10);

            // Clean up bin type name (e.g. "Domestic Food Collection" -> "Food")
            let binType = service.ServiceName.replace("Collection", "").trim();
            binType = binType.replace("Domestic", "").trim();

            if (!collectionsByDate[dateKey]) {
                collectionsByDate[dateKey] = {
                    dateStr: nextDateStr,  // string with timezone
                    bins: []
                };
            }
            collectionsByDate[dateKey].bins.push(binType);
        }
    });

    const calendar = CalendarApp.getCalendarById(CALENDAR_ID);
    if (!calendar) {
        Logger.log("Calendar not found! Please check CALENDAR_ID.");
        return;
    }

    const expectedEvents = {};

    for (const dateKey in collectionsByDate) {
        const info = collectionsByDate[dateKey];

        // Create 'Date' based on the API's returned next date string
        const collectionDate = new Date(info.dateStr);

        // Calculate the event start time: 10 PM night before
        const eventStartTime = new Date(collectionDate.getTime());
        eventStartTime.setDate(eventStartTime.getDate() - 1);
        eventStartTime.setHours(22, 0, 0, 0); // 10:00 PM

        // Let's make the event 30 mins long
        const eventEndTime = new Date(eventStartTime.getTime());
        eventEndTime.setHours(22, 30, 0, 0);

        // Format the title (e.g., "Take out bins: Refuse, Food")
        info.bins.sort();
        const title = "Take out bins: " + info.bins.join(", ");

        expectedEvents[eventStartTime.getTime()] = {
            title: title,
            startTime: eventStartTime,
            endTime: eventEndTime,
            dateKey: dateKey,
            handled: false
        };
    }

    // Clean up changed or cancelled events in the calendar window.
    // 1. Start searching from the most recent 'Last' collection date (so we preserve old successful collections)
    // 2. Search up to 60 days in the future to catch any events that were previously scheduled.
    let searchStartMs = maxLastDateMs || (new Date().getTime() - 7 * 24 * 60 * 60 * 1000);
    const searchStart = new Date(searchStartMs);

    const searchEnd = new Date();
    searchEnd.setDate(searchEnd.getDate() + 60);

    const existingEvents = calendar.getEvents(searchStart, searchEnd);

    for (let i = 0; i < existingEvents.length; i++) {
        const event = existingEvents[i];
        const existingTitle = event.getTitle();

        if (existingTitle.toLowerCase().includes("take out bins")) {
            const eventTimeMs = event.getStartTime().getTime();

            if (expectedEvents[eventTimeMs]) {
                // If an event occurs precisely at expected event start time, it corresponds to our expected event.
                // We just need to check if the exact bins (title) need updating.
                if (existingTitle !== expectedEvents[eventTimeMs].title) {
                    Logger.log(`Updating existing event title from '${existingTitle}' to '${expectedEvents[eventTimeMs].title}'`);
                    event.setTitle(expectedEvents[eventTimeMs].title);
                }

                // Mark this expected event as handled so we don't duplicate it.
                expectedEvents[eventTimeMs].handled = true;
            } else {
                // This existing event falls after the latest collection, but doesn't exist in our current
                // schedule of Next dates. It means this collection was rescheduled or cancelled. Delete it.
                Logger.log(`Deleting invalid/moved event: '${existingTitle}' on ${event.getStartTime()}`);
                event.deleteEvent();
            }
        }
    }

    // Create any expected events that weren't found in the calendar
    for (const ms in expectedEvents) {
        const expected = expectedEvents[ms];
        if (!expected.handled) {
            calendar.createEvent(expected.title, expected.startTime, expected.endTime);
            Logger.log("Created event for " + expected.dateKey + ": " + expected.title);
        }
    }
}
