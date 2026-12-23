// All words shown on the phone. The app and the PDF guide both use this file.

export const SETTINGS = [
  { id: 'format', path: 'Settings › Camera › Formats', set: '24 MP, High Efficiency, ProRAW & Resolution Control off', why: 'Sharp enough to see details under 1 mm, small enough for thousands of photos.' },
  { id: 'lens', path: 'Settings › Camera › Fusion Camera', set: '28 mm and 35 mm lenses off', why: 'Every 1x photo then has exactly the same view.' },
  { id: 'macro', path: 'Settings › Camera', set: 'Macro Control on. If a flower shows up in the Camera app, tap it off', why: 'Stops the iPhone from quietly switching lenses when you get close.' },
  { id: 'corr', path: 'Settings › Camera', set: 'Lens Correction off', why: 'We correct the 0.5x lens on the PC, the same way for every photo.' },
  { id: 'fast', path: 'Settings › Camera', set: 'Prioritize Faster Shooting off', why: 'Every photo gets the same full processing.' },
  { id: 'keep', path: 'Settings › Camera › Preserve Settings', set: 'Live Photo, Night Mode and Macro Control on', why: 'What you switch off stays off.' },
  { id: 'grid', path: 'Settings › Camera', set: 'Grid and Level on', why: 'Shows when the phone is straight.' },
  { id: 'loc', path: 'Settings › Privacy & Security › Location Services › Camera', set: 'No location in the photos: Never', why: 'Keeps the address of the house out of the photos.' },
  { id: 'cloud', path: 'Settings › your name › iCloud › Photos', set: 'If this is on: Download and Keep Originals', why: 'Otherwise the iPhone may keep only small copies.' },
  { id: 'pc', path: 'Settings › Apps › Photos, at the bottom', set: 'Transfer to Mac or PC: Keep Originals', why: 'The PC gets the real files, not converted ones.' },
  { id: 'awake', path: 'Settings › Display & Brightness › Auto-Lock', set: 'Auto-Lock after 5 minutes', why: 'The phone does not sleep in the middle of a loop.' },
  { id: 'app', path: 'In the Camera app', set: '4:3, style Standard. Flash, Live Photo, Night mode and timer off', why: 'Anything automatic makes the photos differ from each other.' },
];

export const PHOTO_RULES = [
  'Hold the phone sideways (wide photos).',
  'Before each loop: hold your finger on the wall across the room until AE/AF LOCK shows.',
  'Take a step, stand still, press the volume button. Then the next step.',
  'Every photo must be sharp. Blurry? Take it again right there.',
];

export const GUIDE = [
  { id: 'day', title: 'Your day', lead: 'It is light from about 9:15 to 15:30. Use the daylight for photos and do the rest in the evening.', steps: [
    '10:00–15:00: photo loops and windows.',
    'After dark: measuring, LiDAR, furniture, copying files.',
    'All lamps on, also in the daytime, and leave them exactly like that until the room is finished.',
    'Do one test room first and check it before you do the rest of the house.',
    'Every evening: copy the photos to a second place.',
  ] },
  { id: 'settings', title: 'iPhone settings', lead: 'Do this once. Menu names can differ a little between iOS versions.', settings: true },
  { id: 'crosses', title: 'Paper crosses', lead: 'White walls look the same everywhere, so the computer gets lost. Numbered paper crosses fix that and give the exact scale.', dg: ['crosses'], steps: [
    'Four papers per room, a big cross and a number on each. Tape that comes off easily.',
    'Spread them over at least two walls, at different heights.',
    'Measure from cross to cross: 1–2 and 3–4. The farther apart, the better.',
    'They stay up for all photos and the LiDAR scan. Then take them down and take one photo of each wall without them.',
  ] },
  { id: 'loop', title: 'The loop', lead: 'Your back is to the wall and the camera looks across the room. One step, one photo.', dg: ['loopPlan'], steps: [
    'Start near a corner, with that corner on your right. Back to the wall, camera 50 cm from it.',
    'Step sideways to your left, 40 cm each time, and take a photo at every step.',
    'Furniture in the way? Walk around it and keep looking across the room.',
    'Go all the way round and take three more photos past your starting point.',
    'Rooms narrower than 2.5 m: the same loop with the 0.5x lens.',
  ] },
  { id: 'overlap', title: 'Why 40 cm', lead: 'Each spot must be in many photos. With 40 cm steps, neighbouring photos share about nine tenths of the picture.', dg: ['overlap'], steps: ['Too close is fine. Too far apart leaves holes that cannot be repaired later.'] },
  { id: 'heights', title: 'Three heights', lead: 'The same loop three times. High sees the floor and table tops, low sees the ceiling and under things.', dg: ['heights'] },
  { id: 'corner', title: 'Corners', lead: 'Always move between two photos.', dg: ['corner'], steps: ['Walk a small curve with five photos.', 'Never stand still and turn. The computer needs to see things shift.'] },
  { id: 'middle', title: 'Ceiling and floor', lead: 'In small rooms the loops miss the middle of the floor and ceiling. This line fills it in.', dg: ['middle'], steps: ['Walk down the middle of the long side, a photo every 40 cm.', 'Ceiling: phone flat at your belly, press the volume button.', 'Floor: arms up in front of you, there and back, so your feet are not always in the same place.'] },
  { id: 'doorway', title: 'Doorways', lead: 'Doorways glue the rooms together. If they are missing, the rooms cannot be joined.', dg: ['doorway'], steps: ['Door wide open. If you can, leave every door open the whole time.', 'Walk straight through: 13 photos, one every 30 cm.', 'Walk back the same way: 13 photos looking the other way.', 'Then the two sides of the frame, from both rooms: 4 photos.'] },
  { id: 'stairs', title: 'Stairs', lead: 'One photo on every step, in both directions.', dg: ['stairs'], steps: ['Up: look up the stairs. Down: look down at the steps.', 'Do it a second time with the 0.5x lens.', 'Start 2 m before the first step and stop 2 m after the last one.', 'Measure one step (height, depth, width), count the steps, and measure the whole height from floor to floor.'] },
  { id: 'mirror', title: 'Windows and mirrors', lead: 'Reflections look like a second room to the computer. Photograph from the side.', dg: ['mirror'], steps: ['Six photos per window or mirror: three from the left, three from the right.', 'Also one photo of the frame, one of the handle and one of the windowsill.', 'Take window photos in daylight. At night the glass is a black mirror.', 'If a mirror comes off the wall easily, take it down for the loops.'] },
  { id: 'orbit', title: 'Furniture', lead: 'Everything you want to move around later in the app needs its own circle.', dg: ['orbit'], steps: ['Pull it away from the wall, so you can walk all the way round.', '24 photos high and 24 low, always with the whole object in the picture.', 'Large sofas and cupboards: the same, 2 m away.', 'Measure width, depth and height. Photograph the label if there is one.', 'Not important or easy to find in a shop? Four photos and the sizes are enough.'] },
  { id: 'behind', title: 'Behind furniture', lead: 'What nobody photographs, the computer has to make up. So photograph it once.', dg: ['behind'], steps: ['First finish the whole room as it is.', 'Then move what moves easily and photograph the wall, skirting board and floor behind it.', 'Too heavy? Hold the phone over and under it and take what you can.', 'Open cupboards, meter boxes and hatches: photograph pipes and wires with the tape in the picture.'] },
  { id: 'materials', title: 'Materials', lead: 'Close-ups make the floor and walls look real later.', steps: ['One straight photo of every floor, wall and ceiling surface, 50 cm away, with the tape in the picture.', 'One more from 1.5 m, so the whole pattern is in it.', 'Stand so that no lamp shines back at you.', 'Paint cans, tile boxes, leftover flooring: photograph the label.'] },
  { id: 'lidar', title: 'LiDAR scan', lead: 'Uses the free app Stray Scanner. It measures depth, which helps most with white walls and scale.', dg: ['lidar'], steps: ['Tap the fps number until it says 15 fps.', 'Walk slowly, one step every two seconds. Let the camera drift gently up and down.', 'End exactly where you began. Keep it under 3 minutes.', 'Then a short second scan: from this room through the door into the next one and back.', 'Open the scan, tap Share, Save to Files.'] },
  { id: 'measureRoom', title: 'Measuring a room', lead: 'The tape decides the real size. Photos and LiDAR only fill in the rest.', dg: ['measureRoom'], steps: ['Stand in the door you normally use and look in. The wall across from you is A. Then clockwise: B right, C behind you, D left.', 'Measure just above the skirting board, tape tight and level.', 'P goes from corner 1 to 3, Q from corner 2 to 4.', 'Ceiling height in five spots, floor to ceiling.', 'The app tells you right away if the numbers cannot be right.'] },
  { id: 'measureWall', title: 'Doors and windows', lead: 'Five numbers for a window, four for a door.', dg: ['measureWall'], steps: ['Measure to the outer edge of the frame.', 'Also measure how thick the wall is, in the door opening.', 'Sockets, switches and radiators: a photo with the tape in it is enough.'] },
  { id: 'join', title: 'Joining rooms', lead: 'Small errors add up from room to room. Wall thickness and the outside length catch that.', dg: ['joinRooms'], steps: ['Measure the wall thickness in every doorway.', 'Measure the house outside: every straight side, corner to corner.', 'Measure the longest line indoors through open doors, if there is one.', 'Is there a step or threshold? Measure the height difference.'] },
  { id: 'bad', title: 'What ruins it', lead: 'These mistakes cannot be repaired at home.', steps: ['Blurry photos: too dark or moved too fast.', 'Lamps or curtains changed halfway through a room.', 'Things moved during a loop: a chair, a door, a pet, a person.', 'Zoom, Portrait mode, Panorama or filters.', 'Turning on one spot instead of stepping.', 'Deleting or editing photos on the iPhone. Leave them all as they are.'] },
];

// The steps of one room, in order. `must` = do not leave without it. `go` = the word on the button.
export const STEPS = [
  { id: 'ready', title: 'Get ready', must: true, kind: 'check', guide: 'crosses', items: [
    ['lamps', 'All lamps on, curtains open'], ['doors', 'Doors wide open'], ['cross', 'Four paper crosses on the walls'], ['lens', 'Lens wiped clean'], ['card', 'Photo of a paper with the room code'] ] },
  { id: 'eye', title: 'Loop 1', sub: 'At your eyes', must: true, kind: 'photo', loop: 'eye' },
  { id: 'high', title: 'Loop 2', sub: 'Arms up', must: true, kind: 'photo', loop: 'high' },
  { id: 'low', title: 'Loop 3', sub: 'At your hip', must: true, kind: 'photo', loop: 'low' },
  { id: 'middle', title: 'Ceiling and floor', must: true, kind: 'photo', guide: 'middle' },
  { id: 'doorway', title: 'Doors and windows', must: true, kind: 'photo', guide: 'doorway' },
  { id: 'lidar', title: 'LiDAR scan', must: true, kind: 'photo', guide: 'lidar' },
  { id: 'measure', title: 'Measure', must: true, kind: 'measure', guide: 'measureRoom' },
  { id: 'objects', title: 'Furniture', must: false, kind: 'objects', guide: 'orbit' },
  { id: 'review', title: 'Check the photos', must: true, kind: 'check', guide: 'bad', items: [
    ['sharp', 'Zoomed into 5 photos per loop: sharp'], ['light', 'Same light everywhere'], ['scan', 'LiDAR scan is saved in Files'], ['materials', 'Close-ups of floor, walls and ceiling with the tape'], ['closets', 'Cupboards, niches and hatches photographed'], ['clean', 'Paper crosses down, one photo of every wall'] ] },
];
export const STAIRS_STEP = { id: 'stairs', title: 'Up and down', must: true, kind: 'photo', guide: 'stairs' };
export const STAIR_ORDER = ['ready', 'stairs', 'lidar', 'measure', 'review'];

export const ROOM_TYPES = ['Living room', 'Kitchen', 'Bedroom', 'Bathroom', 'Sauna', 'Hall', 'Stairs', 'Attic', 'Cellar', 'Garage', 'Other'];

// Extra measurements that only some rooms need.
export const EXTRA_BY_TYPE = {
  Stairs: ['Floor to floor', 'Step height', 'Step depth', 'Step width', 'Number of steps', 'Handrail height'],
  Attic: ['Low wall height', 'Highest point', 'Low wall to the end of the slope', 'Beam width', 'Beam height'],
  Kitchen: ['Worktop height', 'Worktop depth', 'Left corner to the sink drain', 'Left corner to the stove'],
  Bathroom: ['Left corner to the toilet drain', 'Left corner to the sink drain', 'Left corner to the shower drain'],
  Sauna: ['Upper bench height', 'Lower bench height', 'Stove to the wall'],
};

export const HOUSE_NUMBERS = ['Outside front', 'Outside right', 'Outside back', 'Outside left', 'Floor to floor', 'Longest line indoors'];
export const HOUSE_CHECKS = [
  ['outphotos', 'Photos all the way round the outside'],
  ['video', 'One slow video walk through the whole house'],
  ['pipes', 'Pipes, wires and meter box photographed'],
  ['papers', 'Old drawings and renovation photos photographed'],
  ['parents', 'Asked my parents what is behind the walls'],
  ['copy', 'All photos and scans copied to a second place'],
  ['open', 'Opened ten photos from that copy'],
  ['json', 'Copy of this app saved in Files'],
  ['keepphone', 'Nothing deleted from the iPhone'],
];

// The simple way: one photo at a time. `view` = example picture and spot on the map (shots.js). `many` = one or more.
const same = 'Walk to the next corner, with the wall on your left. Back into it and aim at the corner across the room.';
export const EASY = [
  { id: 'door', view: 'door', title: 'From the door', text: 'Stand in the doorway. Get as much of the room in as you can.' },
  { id: 'c1', view: 'c1', title: 'Corner 1', text: 'Back into the corner left of the door. Aim at the corner across the room.' },
  { id: 'c2', view: 'c2', title: 'Corner 2', text: same }, { id: 'c3', view: 'c3', title: 'Corner 3', text: same }, { id: 'c4', view: 'c4', title: 'Corner 4', text: same },
  { id: 'wa', view: 'wa', title: 'Wall across from the door', text: 'Back against the opposite wall. Hold the phone straight.' },
  { id: 'wb', view: 'wb', title: 'Wall on the right', text: 'Right when you come in. Back against the opposite wall.' },
  { id: 'wc', view: 'wc', title: 'Wall with the door', text: 'Go to the other side of the room and look back at the door.' },
  { id: 'wd', view: 'wd', title: 'Wall on the left', text: 'Left when you come in. Back against the opposite wall.' },
  { id: 'floor', view: 'floor', title: 'Floor', text: 'Point the phone down. Get as much floor in as you can.' },
  { id: 'ceiling', view: 'ceiling', title: 'Ceiling', text: 'Point the phone up. Get the lamp in too.' },
  { id: 'window', view: 'window', title: 'Window', text: 'The whole window with its frame. One photo per window.', many: 'window' },
  { id: 'doors', view: 'doors', title: 'Door', text: 'Door closed, the whole door in the picture. One photo per door.', many: 'door' },
  { id: 'furniture', view: 'furniture', title: 'Furniture', text: 'Every big piece, a little from the side. Once from the left, once from the right.', many: 'photo' },
  { id: 'close', view: 'close', title: 'Floor up close', text: 'Lay an A4 sheet on the floor and photograph it from above. It shows the real size.' },
  { id: 'size', kind: 'size', title: 'Three sizes', text: 'With a tape, in centimetres.' },
  { id: 'video', kind: 'video', title: 'One slow video', text: 'Use the Camera app for this one.', must: false },
];
export const EASY_STAIRS = [
  { id: 'bottom', title: 'From the bottom', text: 'Stand 2 m before the first step. Get the whole stairs in.' }, { id: 'top', title: 'From the top', text: 'Look down the stairs from the top.' },
  { id: 'side', title: 'From the side', text: 'If you can see them from the side. Otherwise from halfway up.' }, { id: 'step', title: 'One step up close', text: 'Lay an A4 sheet on a step and photograph it.' }, { id: 'video', kind: 'video', title: 'One slow video', text: 'Use the Camera app for this one.', must: false },
];
export const EASY_OUTSIDE = [
  ...['Front', 'Front right corner', 'Right side', 'Back right corner', 'Back', 'Back left corner', 'Left side', 'Front left corner'].map((title, i) => ({ id: 'o' + (i + 1), title, text: 'Step back until the ground and the roof are both in the picture.' })),
  { id: 'video', kind: 'video', title: 'One slow video', text: 'Use the Camera app for this one.', must: false },
];
