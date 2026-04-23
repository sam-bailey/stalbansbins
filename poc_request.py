import requests

ENDPOINT_URI = "https://gis.stalbans.gov.uk/NoticeBoard9/VeoliaProxy.NoticeBoard.asmx/GetServicesByUprnAndNoticeBoard"
UPRN = 1234 # REPLACE WITH YOUR UPRN

headers = {
    "accept": "application/json",
    "accept-encoding": "gzip, deflate, br"
}
data = {
    "uprn": UPRN,
    "noticeBoard": "default"
}

out = requests.post(ENDPOINT_URI, headers=headers, json=data)
out.json()

# RETURNS:
# {'d': [{'__type': 'Cadcorp.Custom.VeoliaLink.VeoliaService',
#    'ServiceHeaders': [{'TaskType': 'Collect Domestic Refuse',
#      'Last': '2026-04-11T07:00:00+01:00',
#      'Next': '2026-04-24T07:00:00+01:00',
#      'ScheduleDescription': 'Every Friday fortnightly'}],
#    'ServiceName': 'Domestic Refuse Collection'},
#   {'__type': 'Cadcorp.Custom.VeoliaLink.VeoliaService',
#    'ServiceHeaders': [{'TaskType': 'Collect Domestic Recycling',
#      'Last': '2026-04-17T07:00:00+01:00',
#      'Next': '2026-05-01T00:00:00+01:00',
#      'ScheduleDescription': 'Every Friday fortnightly'}],
#    'ServiceName': 'Domestic Recycling Collection'},
#   {'__type': 'Cadcorp.Custom.VeoliaLink.VeoliaService',
#    'ServiceHeaders': [{'TaskType': 'Collect Domestic Food',
#      'Last': '2026-04-17T07:00:00+01:00',
#      'Next': '2026-04-24T07:00:00+01:00',
#      'ScheduleDescription': 'Every Friday'}],
#    'ServiceName': 'Domestic Food Collection'},
#   {'__type': 'Cadcorp.Custom.VeoliaLink.VeoliaService',
#    'ServiceHeaders': [{'TaskType': 'Collect Domestic Paid Garden',
#      'Last': '2026-04-17T07:00:00+01:00',
#      'Next': '2026-05-01T00:00:00+01:00',
#      'ScheduleDescription': 'Every Friday fortnightly'}],
#    'ServiceName': 'Domestic Garden Waste Collection'}]}