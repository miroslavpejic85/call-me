'use strict';

window.myAppConfig = {
    title: 'Call-me',
    name: 'Call-me',
    showGithub: true,
    about: {
        enable: true,
        url: 'https://docs.mirotalk.com/sites/cme',
    },

    // Home page with only the "Call Now" button (disabled by default): hides the display name,
    // room name, "Join" and "call someone directly" fields. Visitors call `user` as a random guest.
    // The called user signs in with a direct link, e.g. /join?user=support&room=Support
    callNow: {
        enable: false,
        user: '', // name to call, required
        room: '', // room of the called user, empty for the default Public room
        video: false, // add a "Video" button: it calls with the camera on, "Call Now" with voice only
        email: '', // add an "Email" button to write to this address, empty hides it
    },

    // MiroTalk apps switcher in the home top bar (hidden by default)
    appSwitcher: {
        show: false,
        domain: 'mirotalk.com', // links default to https://{app}.{domain}/
        apps: 'sfu,p2p,c2c,bro,cme,cloud', // shown apps, in order (rnd and admin are opt-in)
        urls: {}, // optional full URL per app, e.g. { sfu: 'https://meet.example.com' }
        docsUrl: 'https://docs.mirotalk.com/', // footer link, empty hides it
    },

    // Optional room-full dialog overrides. Omitted values use the current locale.
    // Use __limit__ in the message to show the configured participant limit.
    // roomFull: {
    //     title: 'Room is full',
    //     message: 'This room allows up to __limit__ participants.',
    //     action: 'Choose another room',
    //     url: '/',
    // },

    // Optional default room background, used until the user picks their own in Settings.
    // Use a built-in id (none, classic, aurora, mountains, lounge, waves, ocean, city)
    // or an image URL, e.g. '/my-background.jpg' or 'https://example.com/bg.jpg'.
    // background: 'aurora',

    // Optional per-room visual overrides (branding only, NOT security).
    // Keys are room names (as used in ?room=Name). Any omitted field falls
    // back to the global default above. Rooms without an entry are unchanged.
    // rooms: {
    //     Support: {
    //         title: 'Support',
    //         name: 'Support',
    //         subtitle: 'We are here to help',
    //         themeColor: '#0a7d3c',
    //         background: 'lounge',
    //         showGithub: false,
    //         roomFull: {
    //             title: 'All support agents are busy',
    //             message: 'This support room allows up to __limit__ participants.',
    //             action: 'Try another room',
    //             url: 'https://example.com/support',
    //         },
    //     },
    //     Sales: {
    //         name: 'Sales',
    //         themeColor: '#b3005e',
    //         background: 'city',
    //     },
    // },
    //...
};
