/** Act Three: the helmet, the chapel, and whether the Mantle comes off. The format is described in docs/STORY_FORMAT.md. */
export const ACT3 = `
// ---------------------------------------------------------------- The helmet
== fen_start
@flag hunted
maeve: You came. Good. Wipe your feet.
There’s soup on. There’s always soup on. She lets you get all the way to the bottom of the bowl, and then she goes out to the windowsill and comes back with the flower pot. She’s taken the geranium out of it. She’s washed it.
It’s a helmet. It’s always been a helmet. You’ve watered that geranium every summer since you were six, and you’ve never once looked at what it was planted in.
maeve: That’s what I found you in. I couldn’t throw it out, and I couldn’t have it on the shelf looking at me. So I put a flower in it.
maeve: There’s writing on the inside. I told you once that it was only the maker’s mark. It isn’t. I don’t know what it is. I can’t read, {name}. I never told you, because you were so proud of learning. I ought to have shown somebody. I was afraid that it might be an address.
* “Oh, Maeve.” (Hug her.) :: mercy 5 ; truth 1 -> fen_s_hug
* “You had this for thirty years?” :: truth 4 ; mercy -2 -> fen_s_years
* Read it. :: truth 2 -> fen_s_read
== fen_s_hug
maeve: Get off. You’ll have the pan over. Go on, then. For a minute.
-> fen_s_read
== fen_s_years
maeve: I did. You can be cross with me about it. I’ve been cross with me about it since you were three.
-> fen_s_read
== fen_s_read
It’s scratched into the steel with the point of a knife. He’d been in a hurry, and he’d still kept the lines straight.
*Has had milk. Likes stories. Doesn’t like hats. If you can’t keep the little one, please ask for Dunla, at Stiltmarsh. Please don’t tell anybody that I was here. I’m so sorry about the helmet. It’s all I had that was clean.*
maeve: What does it say?
You read it to her. You have to stop in the middle. When you get to the part about the hats, she laughs so much that she has to sit down.
maeve: You didn’t! You *screamed*. I knitted you eleven hats!
* [if flag.clueHelmet] “It was him. It was the last bearer. He carried me here.” :: truth 5 -> fen_s_him
* “I’m going to Stiltmarsh.” :: order 1 -> fen_s_go
== fen_s_him
maeve: The one who disappeared? The one they’ve all been fighting about since? He was in my *field?*
She thinks about that. You can see what she’s thinking about, and it’s not the wars.
maeve: He could have knocked. I’d have given him some soup.
-> fen_s_go
== fen_s_go
maeve: They say it’s bad, down in the Fen. They say that the dead won’t lie still. You take the helmet with you. I don’t care if it’s silly. It’s done all right by you so far.
@gear flowerpot =455
@next fen 1
-> end

== fen_dunla
Eel-Mother Dunla has her front door shut, which she’s never done before. Out past the stilts there’s a long line of people walking through the water. They’re all going west. None of them is breathing.
dunla: Keep your voice down. They don’t do any harm if you don’t get in front of them. They just ask you the same question, over and over, and it’s very polite, and I haven’t slept since the thaw.
You put the helmet on the table. She doesn’t touch it. She walks all the way round it first.
dunla: Well, I never. So *that’s* where you ended up. You’ve still got the ears.
* “You knew me?” :: truth 4 -> fen_d_tell
* “Who brought me here?” :: truth 4 -> fen_d_tell
== fen_d_tell
dunla: It was raining. There were two of them, about your age, and they were soaked, and one of them had a baby in his hat. They’d found you under a cart on the war road. There was nobody else alive on it. They’d been passing you back and forth for two days, and neither of them had any idea which way up you went.
dunla: They were such good *friends*. You don’t see it often. They’d finish each other’s bread. One was called Anders. He was the bearer, though he never said so. The other one was a clever, thin lad, and his name was Cassivar.
[if flag.thorneChair] You know that name. There’s an empty chair, in a room in Ironhold, that nobody’s allowed to sit in.
you: Cassivar *Thorne?*
dunla: He was only a lad with a wet hat, then. You needed milk. So he went out to find you some, in the middle of the night, in the rain. He said that he’d be an hour.
dunla: And as soon as he’d gone, you laughed. You were lying there in your helmet, looking at nobody at all, and you laughed and laughed, as if somebody’d told you a joke. And Anders went as white as milk himself. He said, “*She can hear them,*” or “*he can*”. I forget. He said, “Oh no. Oh, not *this* one.”
[if voice.maelis] maelis: It was the one about the bishop and the goose. You had *such* a good laugh.
-> fen_d_two
== fen_d_two
dunla: So he asked my mother how you’d go about getting a thing like that off your arm. And she told him about the chapel. He was in there until it was nearly light. He came out grey, and he picked you up, and he said to say sorry to his friend. And off he went, east.
* “What about Thorne?” :: truth 5 -> fen_d_thorne
* “He gave it up. Because of me.” :: mercy 3 ; truth 2 -> fen_d_thorne
== fen_d_thorne
dunla: He came back with the milk. He’d been to four farms for it. We told him, and he didn’t believe us. He sat in that doorway for nine days. He changed the milk every morning, in case. I was only a girl, and I brought him his eels. He never ate them. On the tenth day he folded up the blanket and he thanked my mother, and there was nobody in his face any more.
@flag clueMilk
[if !flag.clueThem] @flag clueThem
She gets up, and looks out through the crack in the door.
dunla: They’re all going to the chapel. It’s been under the water since before I was born, and it started coming up again in the spring, when you took to walking about with that arm. The door’s shut, though. The Mire Mother’s got it. She’s a terrible old thing, but she’s been keeping them out.
dunla: If you want to know what he did in there, then you’ll have to get past her. I’d go soon. There’s a great many of them, and they’re starting to *queue*.
@next fen 2
-> end

== fen_mire
The Mire Mother goes down into the mud, a bit at a time, like a tent. She doesn’t seem to be angry. The last of her to go is a hand, and it’s pointing.
Behind her the water’s sliding off a roof. A chapel comes up out of the Fen, with weed in its windows and all its bells full of eels. The door opens. It isn’t locked. It turns out that it’s never had a lock. She’d been *leaning* on it.
[if voice.ithe] ithe: She takes in strays. It says so on every map. I had always taken that for a warning.
A long line of the dead shuffle round to look at you. They’ve been waiting very patiently, and they’ve let you go to the front.
@grow fen.42
-> end

== fen_font
The chapel’s quiet. There’s a stone bowl in the middle of it, with black water in it that doesn’t move. Around the walls there are eight tall stones. Somebody comes here with flowers, or somebody used to.
Six of the stones have got names on them. *Oressa. Kharuun. Sill. Maelis. Dray. Ithe.* One’s much older than the rest, and the name’s been chiselled off it, by somebody who was crying and kept missing. And the last one’s blank.
oressa: That one should have been Anders. He never came to have it cut. He never died with it *on*, you see. He’s not in here with us. We’ve missed him very much.
* “Tell me what he did here.” :: truth 5 -> fen_f_did
* “You all knew. You’ve known who I was since the Hollow.” :: truth 4 ; mercy -1 -> fen_f_knew
== fen_f_knew
maelis: Darling, we knew before you were *sitting up*.
kharuun: We agreed that you should not be told. It was the only vote that has ever been unanimous. I still think that it was wrong.
-> fen_f_did
== fen_f_did
ithe: You wash your arm in that bowl, and you say that you are finished. It does not come off. It only comes *loose*. After that, you may take it off the way that you would take off a ring. It is on page two hundred and seven. They burned that one as well.
ithe: He had worked out what would happen. When a bearer dies, it goes to whoever can hear us. And you had just laughed at one of Maelis’s jokes.
oressa: You were four *months* old.
sill: So he went back to the Keep, and he told the one man he trusted to guard the door. He never told him that there wasn’t anything behind it. He knew that everybody would look there first.
[if flag.aldric=sworn|flag.aldric=told|flag.aldric=relieved|flag.aldric=lied|flag.aldric=ended] You think of Aldric. He stood in front of an empty room for thirty years, and he did it perfectly.
dray: Then he put the kid down in a field, near some houses, where there was a light on. And he went down a hole with that thing in his hand. And he sat on it. So that it’d never get up and come looking for you.
ithe: It took him eleven days. He told us stories the whole time. He said that it was so *we* would not be frightened.
@flag clueAnders
[if flag.foundHow=covered] You’d put your coat over him. You hadn’t known who he was, and you’d put your coat over him.
[if flag.foundHow=robbed] You’d taken his purse. There’d been eleven crowns in it, and a baby’s knitted sock. You’d thought that was an odd thing for a soldier to have. You’d thrown away the sock.
[if flag.foundHow=sat] You’d sat with him for a while, in the dark. You’d told him about your day. You’d thought that nobody was listening.
[if flag.foundHow=refused] You’d said no to it, and it had come with you anyway. He’d been holding it down for thirty years. It had only needed him to stop.
* “Was he my father?” :: truth 4 -> fen_f_father
* “I’ve heard enough. What happens now?” :: order 1 -> fen_f_choice
== fen_f_father
oressa: No, my love. He found you under a cart. He’d known you for three days.
Nobody says anything for a little while. Even Kharuun’s looking at the floor.
* “Then he was my father.” :: mercy 6 ; flag kin father -> fen_f_kin1
* “Then he was a stranger. And he did it anyway.” :: truth 6 ; flag kin stranger -> fen_f_kin2
* “I don’t know what to call that.” :: truth 3 ; ambition -2 ; flag kin unsure -> fen_f_kin3
== fen_f_kin1
oressa: Yes. I think so too.
-> fen_f_choice
== fen_f_kin2
kharuun: I had a father. He was a king. He would not have crossed a *room*.
-> fen_f_choice
== fen_f_kin3
ithe: There is no word for it. I have looked. I shall leave a space.
-> fen_f_choice
== fen_f_choice
The water in the bowl has started to shine a little. It’s the same red as your arm.
sill: It’d work for you, too. It’s only fair that somebody says so. You could put us down. You’d keep everything that you’ve learned, and you’d still be who you are. You just wouldn’t have us, or the fire. And we don’t know if we’d ever get back.
dray: He did it. It can be done.
kharuun: You would be giving up an *empire*.
maelis: You’d be able to hear yourself think, darling. I don’t recommend it.
oressa: You don’t have to decide it for us. We’ve all of us had our turn.
* Wash your arm. Say that you’re finished. :: ambition -9 ; mercy 3 ; flag mantleWas laid -> fen_give
* “No. You’re staying with me.” :: ambition 4 ; order 3 ; flag mantleWas kept -> fen_keep
* “What do you want? All of you?” :: truth 6 ; mercy 2 -> fen_f_want
== fen_f_want
There’s a very long silence. You don’t think that anybody’s ever asked them before.
oressa: I’d like to sit down.
sill: I’d like to see what comes *after* the sunset.
maelis: I’d like somebody to catch me lying, and mind.
dray: I want to not be good at it.
ithe: I should like to know how it ends. And then I should like to close the book.
kharuun: …I would like to go home. I burned it. But I would like to.
first: And I’d like my supper. But I can wait. I’m *used* to it.
@flag choirWants
* Wash your arm. Say that you’re finished. :: ambition -9 ; mercy 3 ; flag mantleWas laid -> fen_give
* “I’ll get you all there. But not today. Stay with me a while longer.” :: ambition 2 ; mercy 5 ; flag mantleWas kept -> fen_keep
== fen_give
You put your arm into the water. It’s cold, and then it’s warm, and then it’s only water.
oressa: Goodbye, my love. Wear a scarf.
You close your fingers round it, and it comes off. It doesn’t hurt at all. It weighs about as much as an egg. You set it down on the wet stone next to the bowl, and it lies there glowing, and it looks very small.
@lay
You wait for one of them to say something.
@leaveDungeon
@finish fen
@start bare
-> pas_bare
== fen_keep
The water goes dark again. Somewhere behind your ear, six people breathe out.
[if voice.maelis] maelis: I wasn’t worried. I’d just like it known that I wasn’t worried.
Then you hear the door. The dead have stopped queueing. They’ve all come in, very quietly, with their hats in their hands, and they’re all looking at your arm. And one of them says it, and then another, and then the whole chapel’s saying it, like a prayer.
*Please may we have it back?*
oressa: Oh, the poor things. They don’t want *you*. They only want somebody to tell them that it’s over. {name}, where are they going to go? They followed it to you the last time.
You think of a kitchen window with a light in it, and a pasture, and a well.
@leaveDungeon
@finish fen
@start dead
@grow fen.72
-> end

// ---------------------------------------------------------------- Kept: they would like it back
== dead_home
@time 0.86
They’ve got here before you. The whole south pasture’s full of them, all the way back to the trees. They’re standing in rows, and they’re dripping. The sheep have given up and gone to sit on the wall.
maeve: There you are. I told them that you wouldn’t be long. I’ve given them all the soup, and they just *hold* it.
[if in.brannoc] brannoc: I’ll take the barn door. No, I know. I just think better when I’m holding a door.
oressa: The ones at the front have been dead the longest. They’ve forgotten how to ask. Be quick with them, and be kind.
@wave deadwave drowned,drowned,thrall,hollow_knight,drowned,hollow_archer 0 640 fen.55
@next dead 1
-> end
== dead_two
The rest of them stop. They move apart, down the middle, the way that people do for a coffin. And somebody comes up between them, walking as if he’s carrying something that he mustn’t spill.
He’s got no helmet. He’s got a kind, tired face. You’ve seen it before, in the light of a lantern, at the bottom of a hole.
[if flag.foundHow=covered] He’s wearing your coat. He’s done it up to the neck, and he’s got the buttons wrong.
[if flag.foundHow=robbed] He keeps patting his pocket. He pats it, and he looks puzzled, and he pats it again.
[if flag.foundHow=sat] He nods to you, the way that you’d nod to somebody who once kept you company on a long wait.
[if flag.foundHow=refused] He holds out his hand. He’s only asking. You said that you didn’t want it, after all.
oressa: Anders. Oh, *Anders*. You can stop now. We’re all right.
anders: I put it down. I was sure that I’d put it down. I’m so sorry. I must have nodded off. If you’ll just give it here, I’ll see that nobody gets hurt.
dray: He can’t hear us. He took it off. He’s the only one of us who ever *did*, and now he can’t hear us. You’re going to have to stop him. And he’s good. He was always good.
@boss anders 0 648 fen.8
-> end
== dead_end
He goes down on one knee, and then he sits. He looks at your arm, and then he looks at your face. He looks for quite a while. Then he looks at your ears.
anders: Oh. You’ve got *big*.
* “You said that I didn’t like hats.” :: mercy 5 ; truth 2 -> dead_e_hats
* “You can stop now. I’ve got it. I’m all right.” :: mercy 6 ; order 2 -> dead_e_stop
* “You could have knocked. She’d have given you soup.” :: mercy 3 ; truth 4 -> dead_e_soup
* [if flag.foundHow=robbed] Give him back his purse. (300 gold) :: mercy 7 ; truth 4 ; gold -300 -> dead_e_purse
== dead_e_hats
He laughs. It’s a very surprised sort of laugh, and it doesn’t sound as if he’s used it in a while.
anders: You *hated* them. You’d get this look. Cassivar said that you’d make a good judge.
-> dead_e_end
== dead_e_stop
anders: Are you? Really? It’s only that somebody’s got to sit with it, you see. It gets lonely. I thought that if I was the one who sat with it…
oressa: Tell him that we remember all of the stories.
You tell him. He puts his hand over his eyes.
-> dead_e_end
== dead_e_soup
Maeve’s come out into the pasture in her slippers. She’s got a bowl in her hands. She walks straight past all of the dead, and she gives it to him.
maeve: It’s only turnip. You did a very good job with the milk.
-> dead_e_end
== dead_e_purse
anders: Ah! There it is. I thought that I’d dropped it.
He opens it, and he looks inside, and he shuts it again. He gives it back to you.
anders: No, you hang on to that. You’ll need it for shoes. They grow so *fast*.
-> dead_e_end
== dead_e_end
anders: Would you do something for me? I sent my friend out for some milk. He’ll be back by now. He’ll be so worried. Would you tell him that I didn’t just…
He doesn’t finish it. All over the pasture, one row after another, they’re lying down. They do it carefully, the way that you’d lie down in somebody else’s house. By morning there’s only grass, and a great many bowls.
You go back to the kitchen. After a while, somebody has to do the washing-up.
@flag act3 kept
@gilt 50 Act Three complete
@finish dead
@grow fen.98
-> pas_act4

// ---------------------------------------------------------------- Laid down: only you
== bare_column
There’s a column of Concord soldiers in Stiltmarsh. They were left behind here in the winter, and nobody’s told them that the war’s been put off. They’ve got the eel-women lined up against the boats.
Your arm comes up by itself, for the fire. There isn’t any. You stand there with your hand out, like somebody asking for change.
[if in.isolde] isolde: That’s all right. We’ll do it the slow way. I’ve always thought that the fire was showing off.
[if in.brannoc] brannoc: We’ve got you. We had you before, too. You just couldn’t hear us over that lot.
[if in.sera] sera: So you’re like the rest of us now. It’s awful, isn’t it? You’ll love it.
[if in.corvane] corvane: You’ll have to block. Properly. With your *feet*. I’ve been waiting for a year to say that.
[if in.eskil] eskil: Just breathe. People forget that it’s an option.
[if solo] There’s nobody to say anything. So you say it yourself. It’s only one word, and it isn’t a very good one, but it gets you moving.
@wave barewave concord,lancer,concord,concord_archer,concord_champion -452 398 fen.5
@next bare 1
-> end
== bare_after
You’re sitting on the edge of the boards with your boots in the water, and your hands won’t stop shaking. You won. You did it with two hands and no miracles, and everything hurts, and you’d forgotten that you could *do* that.
dunla: You’re quick on your feet, for somebody who only just left.
you: What?
dunla: You went through here at dawn. You were going the other way. You didn’t say hello, and you’d got no shoes on, and you were *smiling*. I said to Reedy, that’s not like them at all.
The pale patch on your arm goes cold. You left it on a wet stone, with the door open. It’s had thirty years to learn how to wait, and three seasons to learn how to be *you*.
dunla: I asked where you were off to. You said that you were going home for supper.
@next bare 2
@grow fen.6
-> end
== bare_table
@time 0.8
The light’s on in Maeve’s kitchen. Through the window you can see her with her back to you, stirring something. There’s somebody at the table. They’ve got your face, and they’re holding your spoon.
They’re holding it like somebody who’s been told about spoons.
maeve: Come in, {name}, and shut the door. There’s one of you here already. I knew that it wasn’t you. It said *thank you*.
self: Hello. I kept your place warm. I’ve got all of your memories. The one about the goat is very good. I don’t understand the ones about being sad.
self: They’re all in here with me. They’re shouting. I told them that I’d be a much better one of you. I don’t get tired, and I’m not ever going to put anybody *down*.
* “Get up from that table.” :: ambition 3 ; order 2 ; mercy -1 -> bare_t_fight
* “What do you want?” :: truth 5 -> bare_t_want
* “You can have it. The name, and the arm, and all of it. Just leave the house.” :: ambition -8 ; mercy 3 ; flag act3 without -> bare_t_leave
== bare_t_want
It puts the spoon down. It thinks about it. It’s got your trick of looking at the ceiling.
self: To be picked up. I think that’s all it ever is. He held me down for so long. You picked me up straight away, and you didn’t even know what I was. And then you put me down *too*.
* “I’m sorry. I ought to have asked you. Come outside, and we’ll settle it.” :: truth 4 ; mercy 3 -> bare_t_fight
* “I’m not going to pick you up again. But you don’t have to be me. You could be something else.” :: truth 5 ; mercy 5 ; ambition -4 ; flag act3 without -> bare_t_leave
== bare_t_fight
self: Outside. Yes. She’s just done the floor.
maeve: I’ll keep yours on the stove. *Yours*, I said. Not you, dear. You sit down if you lose.
@tele 6 652
@boss echo_self 6 640 fen.66
@next bare 3
-> end
== bare_t_leave
It looks at you with your own eyes, and it’s completely lost.
self: But then what am I *for?*
you: I don’t know. I didn’t either. You get used to it.
It gets up, and it pushes your chair in. It stops by the door. It doesn’t go out until Maeve’s put a piece of bread in its hand, and then it looks at the bread the whole way down the path.
maeve: Well. It had better manners than you do.
You see it now and then, after that, a long way off. It’s in the Broken Shields most evenings, sitting where the ground fell in, with a red light on its arm. It isn’t doing any harm. It’s waiting. It’s had the practice.
@flag echoWaits
@gilt 50 Act Three complete
@finish bare
@grow fen.98
-> pas_act4
== bare_two
It gets up again. It’s got grass on your knees. It touches your lip, and it looks at the blood, and it’s *interested*.
self: Oh, that’s what that’s like. You do that all the time! Why do you do it all the time?
It runs. It runs the way that you do, with the left arm a bit too high, west across the pasture. It’s going to the only other place that it’s ever lived.
@next bare 4
-> end
== bare_shields
It’s standing on the edge of the hole where the ground gave way under you. That was a year ago, or it was thirty years ago. It depends on which of you is counting. And there are other people standing with it, made of red light, and they’re all holding themselves as if they’re sorry.
You can hear them. It’s very faint, and it isn’t coming from your arm. It’s coming from *his*, or hers, or yours.
@time 0.88
self: I’ve asked them to help me. They don’t want to. They keep telling me where you’re going to hit me, and they’re *lying*.
It’s Maelis. You’d know that laugh anywhere.
@boss echo_self -120 604 fen.78
@wave foehelp echo_blade,echo_archer 0 0 fen.6
@next bare 5
-> end
== bare_three
It’s down on one knee, at the edge of the hole. The red people have gone out, one at a time, like lamps. But the mark’s still burning, and it’s burning too bright, and it’s starting to come through.
self: He sat here with me for eleven days. He told me that somebody’d come one day, and that they’d be *lovely*. I don’t want to go back down there.
It gets up. Everything that you’ve ever been good at gets up with it.
@boss echo_self -120 604 fen.92
-> end
== bare_won
You’re both lying on your backs in the grass, looking at the same stars. One of you’s breathing. The mark’s come off its arm, and it’s lying in the grass between you. It’s about the size of an egg.
self: That was very good. You’re *much* better when you’re frightened. I didn’t know that. I’d left that part out.
It’s started to go thin at the edges. You can hear them now, all six, just at the edge of what you can hear, and they’re all of them holding their breath.
* Pick it up. This time you know what it is. :: ambition 3 ; mercy 4 ; flag act3 took -> bare_w_take
* Leave it. You came here to win, and you’ve won. That’s enough. :: ambition -8 ; truth 3 ; flag act3 without -> bare_w_leave
== bare_w_take
It’s warm. It turns over once in your hand, like something that’s finally got comfortable.
@wear
oressa: You weren’t wearing a *scarf*.
kharuun: I was not concerned.
maelis: He cried.
sill: I tried to tell it about the sunset, and it asked me what the sunset was *for*. I’ve been thinking about it ever since. I think that I may have to sit down.
dray: You won that with nothing. I want you to know I saw that.
And underneath them there’s a new one. It’s very quiet. It sounds a bit like you, on a good day. It says *thank you*, and it’s got the hang of it now.
[if flag.choirWants] ithe: You asked us what we wanted, and then you came back. I have underlined it twice.
-> bare_done
== bare_w_leave
You get up. It takes a while. You leave it in the grass, and you don’t look round until you’re at the top of the field.
The other one’s sitting up. It’s holding the mark in both hands, very carefully. It isn’t putting it on. It’s just keeping it company.
@flag echoWaits
-> bare_done
== bare_done
Your soup’s still on the stove. It’s gone thick. It’s the best thing that you’ve ever eaten, and you say so, and Maeve looks at you very hard.
[if flag.act3=without] you: It’s *me*, Maeve.
[if flag.act3=took] you: It’s me, Maeve. It’s all of us.
maeve: I know who it is. Eat your crusts.
@gilt 50 Act Three complete
[if flag.act3=without] @gear ownhands =560
@finish bare
@grow fen.98
-> pas_act4

// ---------------------------------------------------------------- Without: it can still be taken back
== echo_again
It’s sitting on the edge of the hole, with its knees up. It’s grown its hair a bit differently. It’s got a piece of bread in its hand, and it’s feeding a crow.
self: Hello. I’ve been trying to be something else, the way you said. I’ve got as far as the crow.
self: They ask about you. All the time. I’d give them back, if you wanted. I think that I’d want you to win them properly, though. I’d like it to have been *hard* for somebody to leave me.
* “All right. Properly.” :: ambition 3 -> echo_a_fight
* “Not today. How’s the crow?” :: mercy 2 -> echo_a_crow
== echo_a_crow
self: He’s called Anders. He bites.
-> end
== echo_a_fight
@flag echoFight
@boss echo_self -120 604 fen.98
-> end
== echo_won
It laughs. It’s got its own laugh now. It isn’t yours at all.
self: There. That was properly. Go on. They’ve been packing since *Tuesday*.
@wear
@flag act3 took
@unflag echoWaits
@unflag echoFight
oressa: Look at you. You’ve gone and got *older*.
When you look up, it’s still there. It’s got no mark, and no red light. It’s only somebody sitting in a field, with a crow. It waves.
-> end

// ---------------------------------------------------------------- The end, for now
== thorne_soon
maeve: He’s on the north road, on his own. The carter saw him. He said that he’d stopped to let some ducks go by.
maeve: I’ve got the kettle on. I didn’t know what else to do. What do you *say* to somebody like that?
@flag met_thorne
-> end
`;
