/** Act Two, and the small favours in Act One that it remembers. The format is described in docs/STORY_FORMAT.md. */
export const ACT2 = `
// ---------------------------------------------------------------- Three strangers, in Act One
== str_tansy
There’s a girl of about fourteen sitting by the gate with a clay pot in her lap. She’s holding it the way you’d hold a baby that might go off.
tansy: Don’t come any closer unless you’re going to be careful. It’s a coal, and it’s from the Oldest Fire, and it’s never once been out in four hundred years.
tansy: The Concord took my brother for their forges. I’m bringing him a bit of home. I’ve been awake for six days, because it goes sulky if nobody talks to it, and I think I’m going to be sick.
* “Go to sleep. I’ll sit up with it.” :: mercy 5 ; ambition -2 ; start three -> str_tansy_night
* “I’ll pay somebody to watch it for you.” (150 gold) :: mercy 2 ; start three ; gold -150 -> str_tansy_paid
* “It’s a coal. You can light another one.” :: truth 1 ; mercy -4 ; start three -> str_tansy_no
== str_tansy_night
@time 0.05
She’s asleep before you’ve finished the sentence. You sit with the pot between your boots, and you talk to it. You tell it about Hollowmere. You feel like an idiot for the first hour, and after that you don’t.
Just before dawn it goes grey at the edges. There isn’t any more charcoal in the bag. It needs something to eat, and all you’ve got is what’s in your pockets.
* Give it the wooden spoon you carved when you were seven. :: mercy 4 ; flag word_kiln -> str_tansy_kept
* Break up the bench. It belongs to the town. :: order -4 ; mercy 2 ; flag word_kiln -> str_tansy_bench
* Let it go out, and tell her that you did your best. :: truth -4 ; mercy -4 -> str_tansy_out
== str_tansy_kept
@time 0.3
It takes the spoon the way a cat takes fish. Then it goes red again, right through to the middle, and it stays that way.
tansy: You sat up all night? You look terrible. What did you feed it?
She looks at the handle that’s left, and she can see that it was carved by a child, and she doesn’t say anything for a bit.
tansy: Nobody outside the Kiln’s ever done that. I’m going to tell my auntie. She’ll say it’s nothing, and then she’ll tell *everybody*.
@toast The Ashen Kiln will hear about this
@flag met_tansy
@count stranger
-> end
== str_tansy_bench
@time 0.3
It’s a good solid bench, and it burns until morning. The Reeve’s clerk comes past with a cup of tea, and he looks at the place where the bench used to be, and he looks at you.
tansy: You burned a *bench* for it? You burned the town’s bench? Auntie’s going to love you.
@toast The Ashen Kiln will hear about this
@flag met_tansy
@count stranger
-> end
== str_tansy_out
@time 0.3
It goes out with a small tick, like somebody closing a very small door. You tell her that you did your best. She believes you, and that’s the worst part of it.
tansy: It’s all right. It’s only four hundred years. I’ll… I’ll just tell him that it’s sleeping.
@flag met_tansy
@count stranger
-> end
== str_tansy_paid
You find a baker’s boy who’s up all night anyway. He gives it good charcoal and no conversation. It’s still alight in the morning, though it’s a bit quiet.
tansy: Thank you. That was kind. I’m sorry, I thought for a moment that you were going to do it yourself.
@flag met_tansy
@count stranger
-> end
== str_tansy_no
tansy: You can’t, though. That’s the whole *point* of it.
She turns round so that her back’s to you, and she goes on talking to the pot. She’s telling it not to mind.
@flag met_tansy
@count stranger
-> end

== str_aksel
A very old man is selling dried fish from a tray that hasn’t got any fish on it. There’s frost on his collar. The sun’s out, and it doesn’t seem to have noticed him.
aksel: I had four hundred and six names in my head when I left home. I say them every morning, so that somebody has. This morning I got to four hundred and five.
aksel: I found it again at lunch. I may not find it next time. So I am going about giving them away, one each, to people who look as if they might be careful. Would you carry one for me? You will never be paid for it, and nobody will ever check.
* “Yes. Who is it?” :: mercy 4 ; truth 2 ; start three -> str_aksel_yes
* “I’ve got six people in my head already.” :: truth 3 ; start three -> str_aksel_six
* “I’d only forget it.” :: truth 4 ; ambition -1 ; start three -> str_aksel_no
== str_aksel_six
aksel: Then you have practice! And she is very small. She would hardly take up any room at all.
* “All right, then. Tell me about her.” :: mercy 3 -> str_aksel_yes
* “No. I’m sorry.” :: order 1 -> str_aksel_no
== str_aksel_yes
aksel: Her name is *Linnea*. She is seven years old. She liked *boats*. She was standing at the front, because she wanted to see.
He makes you say it back to him three times. Then he closes his eyes and lets out a breath, and you can see that he’s put something heavy down.
[if voice.ithe] ithe: I could write it down for you. But I think that you are supposed to do this one yourself.
aksel: Linnea, aged seven, who liked boats. If anybody from the north should ever ask you what name you are carrying, that is what you say.
@flag linnea
@flag met_aksel
@count stranger
-> end
== str_aksel_no
aksel: That was honest, and I would rather have that. A lot of people say yes. I can see them drop it before they have reached the corner.
@flag met_aksel
@count stranger
-> end

== str_oswin
A young man in purple robes is standing in the middle of the street with a small brass bell in his hand. He’s been crying, and he’s got a cold, and both of them seem to be permanent.
oswin: Excuse me. Hello. I’m a novice from the Stormspine, and I can’t go home until I’ve heard one true thing from a stranger. It has to be something that costs you a bit. If it’s a lie, the bell rings by itself.
oswin: I’ve been here for *five weeks*. It’s rung for everybody. It rang when a man told me what time it was.
* [if flag.foundHow=robbed] “I robbed a dead man. I still think about what he’d have needed it for.” :: truth 6 ; start three ; flag word_perch -> str_oswin_true
* [if flag.ward=burned] “I burned forty-two people so that I wouldn’t have to decide about them one at a time.” :: truth 7 ; start three ; flag word_perch -> str_oswin_true
* [if flag.levy=gave|flag.levy=walked] “I let them take my friend. It was easier than I’d thought it would be.” :: truth 7 ; start three ; flag word_perch -> str_oswin_true
* “I’m frightened all the time, and everybody thinks that I’m brave.” :: truth 5 ; ambition -2 ; start three ; flag word_perch -> str_oswin_true
* “I like the thing on my arm. I like it more every day.” :: truth 5 ; ambition 3 ; start three ; flag word_perch -> str_oswin_true
* “I’ve never wanted anything for myself.” :: truth -4 ; start three -> str_oswin_lie
* “That’s none of your business.” :: truth 1 ; mercy -2 ; start three -> str_oswin_none
== str_oswin_true
You both look at the bell. It hangs there. A cart goes past, and a dog, and some rain, and it doesn’t make a sound.
oswin: Oh. Oh, thank you. I’m so sorry. That’s *awful*. Thank you so much.
He hugs you before either of you has thought about it. Then he picks up his bag and runs, all the way down the street and out through the gate, and you can hear him telling the guard that he’s going home.
[if voice.maelis] maelis: That was dreadful to listen to. You were very good at it. Please don’t make it a habit.
@toast The monks of the Stormspine will hear about this
@flag met_oswin
@count stranger
-> end
== str_oswin_lie
The bell goes off like a dropped tray. People open their shutters to look.
oswin: No, that’s all right. Everybody says that one.
@flag met_oswin
@count stranger
-> end
== str_oswin_none
The bell doesn’t ring. He looks at it, and then he looks at you, quite hopefully.
oswin: That *was* true. But I don’t think it cost you anything. Did it?
@flag met_oswin
@count stranger
-> end
== str_end
The girl with the pot has gone east, and the old man with no fish has gone north. The boy with the bell never stopped running. You’ll most likely never see any of them again.
[if flag.word_kiln&flag.linnea&flag.word_perch] sill: You’ve just been kind to three people from three places that can’t stand each other. I’ve seen treaties that started with less.
-> end

// ---------------------------------------------------------------- The letters
== envoys
halloran: You’ve got post. I’ve had it on the windowsill, because one of them was smoking.
She puts three letters down in front of you. The first one is scorched. The second is wet, and it isn’t getting any drier. The third is folded into a bird, and when she lets go of it, it tries to leave.
halloran: That’s the Ashen Kiln, out east. That’s the Tidebound, up in the ice. And that one’s from the monks who live on top of the Stormspine and get hit by lightning on purpose. They all want to see you, and they all want to be first.
* “What do they want from me?” :: truth 2 -> env_what
* “What do you know about them?” :: order 1 -> env_know
* “I’ll answer all three. I’ll start with whichever’s nearest.” -> env_go
== env_what
halloran: They want you to stand next to them when he comes. Thorne’s spent thirty years being careful. Now he’s building roads. You don’t build a road that wide for turnips.
-> env_know
== env_know
halloran: They’ve each got something that he’s afraid of. The Kiln’s got a fire, the Tidebound have got a wave, and the monks have got a bell. And not one of them will be in a room with the other two. You’d have to go to each of them and be *charming*. I did wonder about sending somebody else.
-> env_go
== env_go
halloran: You can take them in any order you like. I’ll tell you this much, though. None of them’s going to sit still and wait for you. Whichever one you leave until last will be in the worst state, and that’s nobody’s fault except the calendar’s.
[if !done.three&!q.three>=0] halloran: Before you go, there are three odd people hanging about in my town. There’s a girl with a pot, an old man with no fish, and a boy with a bell. They’re from those same three places. If I were you, I’d go and be nice to them.
@next roads 1
-> end
// ---------------------------------------------------------------- The Oldest Fire
== kiln_start
@start kiln
sabela: So you’re the one with the arm. You’re shorter than the letter said. Sit down. It’s your round.
You buy the drink. It arrives on fire, and she blows it out for you, which seems to be manners.
[if flag.word_kiln] sabela: My niece came by here with a pot in her arms, and she told me that somebody in Marrowgate sat up all night with one of our coals. She said they fed it their own spoon. I’ve told that to everybody I’ve met. I even told the mountain.
sabela: Thorne’s coming in the spring, and we’ve got one thing that could stop him, and it’s asleep under that hill. It’s the first fire that anybody ever lit. All the others came from it. I’d like to leave it be. The young ones wouldn’t.
sabela: There’s forty of them up at Clinker Camp, calling themselves the Unbanked. They rob Concord wagons, and they rob ours when they can’t find any. My sister’s girl is in charge. Her name’s Rusk. They mean to walk into the Slag Forge and wake it up, whether it wants to or not.
* “Why did the Kiln stop fighting, thirty years ago?” :: truth 4 -> kiln_why
* “If it could stop Thorne, why shouldn’t they wake it?” :: ambition 3 -> kiln_should
* “I’ll go and bring your niece home.” :: mercy 2 ; order 1 -> kiln_go
== kiln_why
sabela: The bearer came here. The last one. He was thin, and he had lovely manners. We thought that he’d come to fight for us. He walked straight past everybody, and he went down into the Forge, and he put his arm in the fire.
sabela: He was trying to burn it *off*. And the fire took hold of that mark, and the whole town heard it. There were six voices, clear as anything. They weren’t screaming. They sounded like people who’ve been asked to stay late, again, and who haven’t got the heart to say no.
sabela: Well. We’d been feeding our dead into that fire for eleven years, so as to keep the war hot. We’d never thought to ask how *they* felt about it. We put our hammers down that same night.
[if voice.oressa] oressa: I remember that. It didn’t hurt. I remember that somebody up there was crying, and that I wanted to make them a cup of tea.
-> kiln_go
== kiln_should
sabela: Because it isn’t a *weapon*, love. It’s my family. You don’t go and shake your great-grandmother awake because there’s somebody at the door with a sword. Or perhaps you do. I’ve been going back and forth on it since Tuesday.
-> kiln_go
== kiln_go
sabela: Clinker Camp’s north and east, up on the ridge. They’ll come at you with everything they’ve got, because they’re nineteen. Try not to break any that you couldn’t mend.
@next kiln 1
-> end

== kiln_camp
The last of them sits down hard and puts her hammer in her lap. She’s got her aunt’s jaw, and somebody else’s breastplate, and she’s trying very hard not to look at her own bleeding knee.
rusk: Go on, then. Tell me I’m a stupid girl. Tell me the old ones know best. They’ve had thirty years to do something, and what they’ve done is *bread*.
rusk: They take ten of us every autumn. I’ve got a brother in the forges at Ironhold, and he makes the chains for the next ten. I’m supposed to be polite about it.
* “You’re right about all of it. You’re just wrong about the fire.” :: truth 4 ; mercy 3 ; flag rusk home -> kiln_c1
* “Show me the way in. We’ll go and ask it together.” :: truth 3 ; ambition 2 ; flag rusk guide -> kiln_c2
* “Go home, before you get somebody killed.” :: order 4 ; mercy -1 ; flag rusk sent -> kiln_c3
* “You’ve got forty fighters. I could use forty fighters.” :: ambition 6 ; voice kharuun 4 ; flag rusk mine -> kiln_c4
== kiln_c1
rusk: You could have started with that. You could have said it from over *there*, with your hands up, and we’d have saved a lot of bandages.
She gives you a key. It’s hot. She’s been keeping it in her sock.
-> kiln_c5
== kiln_c2
rusk: Ask it? Nobody’s ever *asked* it. Auntie just stands at the top and shouts down that dinner’s ready.
-> kiln_c5
== kiln_c3
rusk: You sound just like them. Do you know that? You’re only about ten years older than I am, and you sound just like them.
-> kiln_c5
== kiln_c4
rusk: To do what?
kharuun: She asked the right question. Have an answer ready. I never did, and look at me.
-> kiln_c5
== kiln_c5
rusk: The Slag Forge is further on, under the hill. The Last Stoker keeps the door. He’s been putting coal on that fire since before there was a Concord, and he doesn’t think that anybody else does it properly.
@grow cinder.42
-> end

== kiln_fire
Behind the place where the Stoker fell, there’s a grate no bigger than the one in Maeve’s kitchen. There’s a fire in it. It’s quite a small one. It’s the first one, and once you’ve looked at it, you understand that every other fire you’ve ever seen was doing an impression.
oldest: OH, YOU’VE COME BACK. NO. YOU’RE A DIFFERENT ONE. IT’S THE SAME SIX, THOUGH. HELLO, DEARS.
[if voice.oressa] oressa: Good evening. You’ve kept it lovely in here.
oldest: THE LAST ONE ASKED ME TO BURN THAT OFF HIM. I COULD HAVE DONE IT. I TOLD HIM THAT I’D HAVE TO TAKE HIM TOO. HE THOUGHT ABOUT IT FOR SUCH A LONG TIME. AND THEN HE SAID, *NOT TODAY, I’VE GOT TO PICK SOMEBODY UP.*
* “Pick who up?” :: truth 5 -> kiln_f_who
* “There’s an army coming. Will you wake up for us?” :: ambition 4 ; order -2 ; flag kiln lit -> kiln_f_lit
* “I came to tell you that you can go on sleeping.” :: mercy 5 ; ambition -3 ; flag kiln banked -> kiln_f_bank
* “What do *you* want?” :: truth 4 ; mercy 3 ; flag kiln asked -> kiln_f_ask
* “I want some of you to take with me.” :: ambition 7 ; mercy -2 ; voice kharuun 4 ; flag kiln taken -> kiln_f_take
== kiln_f_who
oldest: HE DIDN’T SAY. HE SMILED, THOUGH. IT WAS THE FIRST TIME. YOU GET TO KNOW A SMILE, IN MY LINE OF WORK. SOMEBODY SMALL, I THOUGHT.
@flag clueSmall
* “There’s an army coming. Will you wake up for us?” :: ambition 4 ; order -2 ; flag kiln lit -> kiln_f_lit
* “I came to tell you that you can go on sleeping.” :: mercy 5 ; ambition -3 ; flag kiln banked -> kiln_f_bank
* “What do *you* want?” :: truth 4 ; mercy 3 ; flag kiln asked -> kiln_f_ask
* “I want some of you to take with me.” :: ambition 7 ; mercy -2 ; voice kharuun 4 ; flag kiln taken -> kiln_f_take
== kiln_f_lit
oldest: AN ARMY? AT MY AGE? WELL. I SUPPOSE THAT I COULD GET UP. IT’LL BE VERY WARM. YOU HAD BETTER TELL THE PEOPLE ON THE MOUNTAIN. THEY’LL MISS THE RAIN.
The hill moves. It’s only a little, like somebody feeling about for their slippers.
-> kiln_f_end
== kiln_f_bank
oldest: HAVE THEY SENT YOU ALL THIS WAY TO TUCK ME IN? AREN’T YOU KIND. LEAVE THE DOOR ON THE LATCH, THEN. IN CASE.
-> kiln_f_end
== kiln_f_ask
The fire doesn’t say anything for so long that you begin to think it’s gone out.
oldest: I’D LIKE SOMEBODY TO COME DOWN AND SIT WITH ME. NOT TO FEED ME ANYBODY. JUST TO SIT. THEY USED TO TELL ME ABOUT THEIR DAY.
[if voice.ithe] ithe: Four hundred years of offerings, and nobody had thought to ask. I am going to need a bigger page.
-> kiln_f_end
== kiln_f_take
oldest: SOME OF ME. YES. PEOPLE DO ASK THAT. MIND YOUR FINGERS. IT ISN’T A PET.
You come away with a flame in the palm of your hand. It doesn’t burn you. It’s watching you, the way that a goose watches a child.
@codex fire
-> kiln_f_end
== kiln_f_end
@next kiln 3
@grow cinder.72
-> end

== kiln_end
sabela: You’ve been down there. You’ve got soot in your ears, and you’re standing up straighter. What did she say?
[if flag.kiln=lit] you: She’s getting up.
[if flag.kiln=lit] sabela: Oh. Oh, no. Oh, *good*. I don’t know. I’d better find her a chair.
[if flag.kiln=banked] you: I told her that she could sleep. She’s left the door on the latch.
[if flag.kiln=banked] sabela: That’s just like her. So we’ve got her if we need her, and nobody had to shout. I’d have been glad of you thirty years ago.
[if flag.kiln=asked] you: She’d like somebody to go down and tell her about their day.
[if flag.kiln=asked] Sabela sits down on the anvil. She takes a while to get her face in order. That evening you see her going up the hill with a stool under her arm, and a very long way behind her, trying not to be noticed, there’s Rusk.
[if flag.kiln=taken] She looks at what’s in your hand. She doesn’t ask, and she doesn’t say anything, and she moves her chair back.
[if flag.rusk=mine] sabela: And my niece tells me that she’s got a new boss. I’d sleep better if I knew what you wanted them for.
[if flag.rusk=home|flag.rusk=guide] sabela: Rusk’s home. She’s eaten four dinners. She says that you were all right. You’ve no idea what that means, coming from her.
[if !flag.word_kiln&flag.ward=freed] sabela: I’ve heard about you and that doctor’s cellar, too. You opened a door that nobody else would even look at. Around here, that counts.
[if !flag.word_kiln&flag.ward=freed] @flag word_kiln
[if !flag.word_kiln&flag.ward=told] sabela: And I’ve heard that you told a whole town what was in its own cellar. That takes a warm heart, or a very thick skin. We like both.
[if !flag.word_kiln&flag.ward=told] @flag word_kiln
[if flag.word_kiln&!flag.kiln=taken] sabela: So here’s my word, and it’s for you and not for the Concord. If you ever ask the Kiln for something hard, we’ll do it first and shout at you afterwards.
[if !flag.word_kiln] sabela: You’ve done us a good turn, and I’m grateful. I don’t *know* you, though. If you ever want something hard from the Kiln, somebody’s going to want to test you with a hammer first.
sabela: I’ll come to your table in Marrowgate, when it’s time. Tell the other two that I’m not sitting next to anybody wet.
@gear kilnband cinder.95
@gilt 30 The Oldest Fire
@finish kiln
@grow cinder.98
@count road
? roads=1 -> pas_first
? roads=2 -> pas_second
-> pas_third

// ---------------------------------------------------------------- Four Hundred and Six
== veil_start
@start veil
ysolt: You came. I had begun to think that the letter had dried.
Behind her there’s a wall with names cut into it, floor to ceiling. Some of them have been touched so often that they’re nearly smooth.
ysolt: Before we talk, there is a thing I ask everyone. My uncle Aksel has been walking about in the south for years, giving our names away to strangers. Are you carrying one for us?
* [if flag.linnea] “Linnea, aged seven. She liked boats.” :: truth 4 ; mercy 3 ; flag word_veil -> veil_name
* [if flag.linnea] “Annika, aged nine. She liked horses.” :: truth -1 -> veil_wrong
* [if flag.linnea] “Linnea, aged nine. She could sing.” :: truth -1 -> veil_wrong
* [if flag.linnea] “I was. I’ve lost it. I’m sorry.” :: truth 4 -> veil_lost
* [if !flag.linnea] “No. I’m not.” :: truth 2 -> veil_none
* “What happened to them?” :: truth 2 -> veil_what
== veil_what
ysolt: They are still there. You can see them from my window. Now, please. A name?
* [if flag.linnea] “Linnea, aged seven. She liked boats.” :: truth 4 ; mercy 3 ; flag word_veil -> veil_name
* [if flag.linnea] “Annika, aged nine. She liked horses.” :: truth -1 -> veil_wrong
* [if flag.linnea] “Linnea, aged nine. She could sing.” :: truth -1 -> veil_wrong
* [if flag.linnea] “I was. I’ve lost it. I’m sorry.” :: truth 4 -> veil_lost
* [if !flag.linnea] “No. I’m not.” :: truth 2 -> veil_none
== veil_name
She puts her hand flat on the wall, quite low down, at about the height of a child.
ysolt: She was at the front, because she wanted to see. Four hundred and five of these I say for my people. That one, I shall now say with you. Thank you. Please sit down. Somebody will bring you some soup, and I apologise for it in advance.
-> veil_task
== veil_wrong
ysolt: There is no such person on my wall. But you tried to find one for me. That is more than most of them do.
-> veil_task
== veil_lost
ysolt: You held it for a while, and that was a while when my uncle did not have to. I shall not pretend that I am not sorry.
-> veil_task
== veil_none
ysolt: No. Most people are not. I ask them all the same.
-> veil_task
== veil_task
ysolt: Now I shall tell you what I put in the letter, and then what I did not. The wave could stop an army. If I asked, they would let one finger of it go. That is what I wrote.
ysolt: What I did not write is that something has changed. The ice is speaking at night. I sent our best diver down to look, and he has been gone for six weeks. The hole that he used is on the Glass Shore. His rope is still in it. Nobody here will pull it up, because then we would know.
* “I’ll pull it up.” :: mercy 3 ; order 1 -> veil_go
* “Six weeks? He’s dead.” :: truth 3 ; mercy -1 -> veil_dead
* “How long can one of you hold your breath?” :: truth 2 -> veil_breath
== veil_dead
ysolt: That is certainly the likeliest thing. I have brought up a good many ropes. I would like to have one more afternoon of not having brought up this one.
-> veil_go
== veil_breath
ysolt: For about nine minutes. He once did eleven, and he was unbearable about it for a month.
-> veil_go
== veil_go
ysolt: Follow the shore, west of here. Look for a flag with a fish on it. He painted the fish himself. You will not mistake it for a good one.
@next veil 1
-> end

== veil_rope
There’s a hole in the ice, as round as a plate. A rope goes down into it. The flag beside it has a fish on it, and the fish has eyelashes.
You take hold of the rope and pull. It comes up quite easily for a while. Then it stops. Then, from the other end, somebody tugs twice, politely, as if to say that they’d nearly finished.
A hand comes out of the water, and then a head. He’s blue. He takes one very long breath, and he looks delighted with it.
eskil: Nine minutes! Tell me that was nine minutes. Is it still Thursday?
* “It’s been six weeks.” :: truth 4 -> veil_r_weeks
* “Who are you?” :: truth 1 -> veil_r_who
* Get him out of the water. :: mercy 4 -> veil_r_out
* [if ambition>=20] Cut the rope. Whatever comes back up after six weeks isn’t a man. :: mercy -9 ; order 2 ; voice dray 4 ; flag eskil cut -> veil_r_cut
== veil_r_weeks
eskil: Ah. No. I counted. I’m very good at counting. It’s the only thing that I’m… *six weeks?* Oh, my mother’s going to have given away my room.
-> veil_r_out
== veil_r_who
eskil: Eskil Undertow. I’m a diver. I go down and see if they’re all right, and then I come up and tell everybody. That’s the job. The second half’s the important half, and I’ve been told that I’m a bit slow at it.
-> veil_r_out
== veil_r_out
He weighs a good deal more than he ought to, and all of it’s water. When he’s sitting on the ice with your coat round him, he stops smiling for a moment, and you can see how much work it is.
eskil: I went under the wave. Right under. You’re not supposed to be able to. I walked about in there, on the bottom, and they *looked* at me. All of them. They can’t turn their heads, so they did it with their eyes.
eskil: I’ve got to go back down and ask them something, and I can’t do it by myself. The good hole’s further out, on the other side of a beast the size of a church. I don’t suppose that you’re busy?
* “Come with me, Eskil. We’ll go together, and you can stay as long as you like.” :: mercy 3 ; bond eskil 8 ; flag eskil came -> veil_r_join
* “Show me the way, and then go home to your mother.” :: mercy 2 ; order 2 ; flag eskil stayed -> veil_r_stay
== veil_r_join
eskil: As long as I like? You shouldn’t say that to a man who’s just been away for six weeks because he lost count.
@recruit eskil
@next veil 2
@grow frost.4
-> end
== veil_r_stay
eskil: That’s very sensible. I’ve never been able to do sensible. I’ll take you as far as the hole, and I’ll hold the rope. That’s a job too.
@guest eskil
@next veil 2
@grow frost.4
-> end
== veil_r_cut
The rope parts with a sound like a plucked string. He looks at the end of it, and then at you. He isn’t angry. He looks like somebody who’s been told the wrong time.
eskil: But I hadn’t finished telling you…
The water closes over him. It doesn’t splash. It’s had a lot of practice.
[if voice.oressa] oressa: That was a *boy*. That was a boy, and he was cold.
You still need the other hole. His flag’s pointing at it. He’d drawn a little arrow under the fish.
@next veil 2
@grow frost.4
-> end

== veil_hunger
The White Hunger lies down in the snow, and it goes on lying down for quite some time, because there’s such a lot of it. Underneath, where it had been sleeping, there’s a hole in the ice. It’s worn smooth, and there’s light coming up out of it.
[if in.eskil|flag.eskil=stayed] eskil: It wasn’t guarding it, you know. I think it was just listening. It’s nice, down there. You can hear them breathing.
@grow frost.62
-> end

== veil_under
You go down on the rope. The cold hurts, and then it doesn’t, and that’s the part they warn you about. Then your boots touch the bottom, and there’s air. There’s a whole street down here, with the sea standing up on either side of it like curtains.
They’re all where they were. A man’s halfway through taking off his hat. Two women are holding hands, and one of them has just thought of something. At the front there’s a very small girl on tiptoe.
[if in.eskil|flag.eskil=stayed] eskil: Good morning, everybody. I’ve brought somebody. No, don’t get up.
And their eyes move. All eight hundred and twelve of them. They come round, slowly, to you.
[if in.eskil|flag.eskil=stayed] eskil: You see? It isn’t the *ice* that’s holding it. I thought it was the ice, too. It’s them. They were asked to stop it, and they’re stopping it. They’ve been doing it by hand for two hundred years.
There’s a woman near the front with a letter in her fist. She’s been holding it out to you since long before you were born. It says, *To the Bearer, wherever you are. Please hurry.*
sill: Don’t read that.
* “Sill, what is it?” :: truth 5 ; voice ithe 2 -> veil_u_sill
* Take the letter, and read it out loud. :: truth 5 ; mercy 1 -> veil_u_read
* Leave the letter. Talk to *them*. :: mercy 4 -> veil_u_ask
== veil_u_read
It isn’t long. It says that the sea’s been pulling back for nine days now. It says that they’ve heard there’s somebody who can help. It says that there are children here. The date on it is two hundred years old, and it’s addressed to the third bearer of the Mantle, Sill, called the Wanderer.
-> veil_u_sill
== veil_u_sill
You’ve never heard Sill take so long over anything.
sill: They sent me one like it. A proper letter, with a seal. I got it in the first week of October. I was up on the Stormspine, and I thought, I’ll just see the sunset first. They were so good that year. I stayed for all of October.
sill: I’ve told you about that sunset. I’ve told *everybody* about that sunset. I never told anyone what was in my pocket.
@flag sillLetter
* “You should tell them that. They’re right here.” :: truth 5 ; mercy 2 ; flag veil sorry -> veil_u_sorry
* “You didn’t know, Sill.” :: mercy 5 ; truth -1 ; flag sill eased -> veil_u_ask
* “You let four hundred people drown because the view was nice.” :: truth 5 ; mercy -4 ; voice sill -10 ; flag sill blamed -> veil_u_ask
== veil_u_sorry
sill: I can’t.
sill: …I’m sorry. I’m Sill. I’m the one that you wrote to. I got it. I got it in plenty of time.
Nothing moves. The sea stands there on both sides, shaking a little. Then the small girl at the front, who can’t possibly do it, comes down off her tiptoes. She’s been holding that for two hundred years. She looks as though it’s a relief.
[if in.eskil|flag.eskil=stayed] eskil: Oh, *well done*. Well done. I don’t know who you’re talking to, but well done.
-> veil_u_ask
== veil_u_ask
You’re going to have to ask them for something. You’ve been trying to find a way to put it ever since your boots touched the ground.
* “There’s an army coming. Could you let go of just a little of it, when I ask?” :: truth 3 ; ambition 2 ; flag veilAsk finger -> veil_u_finger
* “When this is over, I’ll find a way for you to stop.” :: mercy 6 ; order 2 ; flag veilAsk promise -> veil_u_promise
* “Hold on. Whatever happens, you have to hold on.” :: order 6 ; mercy -2 ; flag veilAsk hold -> veil_u_hold
== veil_u_finger
Eight hundred and twelve eyes think about it. Then, very slowly, one hand in the third row lifts a finger. High above you, the whole weight of the sea creaks, and one single drop falls out of it and hits you on the nose.
-> veil_u_end
== veil_u_promise
Somewhere at the back, a man who’s been frowning for two hundred years stops frowning.
[if voice.maelis] maelis: You’ve just promised something to four hundred people, darling, and you’ve no idea how you’re going to do it. I’m *so* proud.
-> veil_u_end
== veil_u_hold
They hold on. Of course they do. It’s the only thing that anybody’s ever asked them for. The girl at the front goes back up on her toes.
-> veil_u_end
== veil_u_end
@next veil 4
@unguest eskil
@grow frost.86
-> end

== veil_end
ysolt: You have been under it. You have that look. I had it for a year. Tell me, please. All of it, and in order.
You tell her. It takes a long time. She writes none of it down, and you can see her putting each thing away somewhere safe.
[if flag.eskil=came] eskil: And I’m not dead, Speaker! I should have led with that.
[if flag.eskil=came] ysolt: I had noticed, Eskil. Your mother has given away your room.
[if flag.eskil=stayed] ysolt: And you brought me back my diver. I had already cut his name. I shall have to fill it in with something. I have never been so glad to have spoiled a wall.
[if flag.eskil=cut] ysolt: And our diver? The rope?
[if flag.eskil=cut] you: There was nobody on it.
[if flag.eskil=cut] She looks at the end of the rope in your hands. It’s been cut, and it was cut clean. She looks for quite a while. Then she thanks you for coming.
[if flag.veil=sorry] ysolt: The bearer that we wrote to came at last, then. He was late, and he was sorry. I am going to have to think about that. I had been planning to be angry for the rest of my life.
[if flag.veilAsk=finger] ysolt: One finger. Then it can be done. I wish that I did not know that.
[if flag.veilAsk=promise] ysolt: You promised them. You had no right to do that. I am so glad that you did.
[if flag.veilAsk=hold] ysolt: You told them to hold on. Yes. It is what I tell them, too. I have never once liked the sound of it.
[if !flag.word_veil&flag.levy=offered] ysolt: I have been told something about you. When the Concord came to your village for five people, you put yourself down as one of them. We are a people who stood in front of something. We know what that is.
[if !flag.word_veil&flag.levy=offered] @flag word_veil
[if !flag.word_veil&flag.aldric=relieved] ysolt: I have been told something about you. You found a man who had been standing guard for thirty years, and you told him that he could stop. I would like you to know what that means, up here.
[if !flag.word_veil&flag.aldric=relieved] @flag word_veil
[if flag.eskil=cut] @unflag word_veil
[if flag.word_veil] ysolt: You have the word of the Tidebound. We do not give it often. It has been known to last.
[if !flag.word_veil] ysolt: You have our thanks. You do not have our word. If the day comes when you must ask us for something heavy, then somebody will have to see how much *you* can carry.
ysolt: I shall come to your table. I would be grateful if it were not too near the fire.
@gear tidecoat frost.95
@gilt 30 Four hundred and six
@finish veil
@grow frost.98
@count road
? roads=1 -> pas_first
? roads=2 -> pas_second
-> pas_third

// ---------------------------------------------------------------- The Last Bell
== perch_start
@start perch
tam: Ah! You walked up. Most people get to the four-thousandth step and send a pigeon. Sit down before you fall down. Not there. That one gets struck at four o’clock.
[if flag.word_perch] tam: You’ve met our Oswin. He came home in such a state. He won’t tell anybody what you told him, but he’s stopped asking whether he’s good enough to be here. So thank you, whatever it was. I expect it was dreadful.
tam: Now then. We’ve got two hundred and eleven bells, and two hundred and ten of them are for hearing the truth with. The last one’s different. If you struck *that* one, properly, with something to say, then every lie for a hundred miles would break. Do you know what an army’s made of? It’s mostly lies. They’ve told each other that they aren’t frightened.
tam: There’s just one difficulty. The bell’s got no tongue. It hasn’t had one for thirty years. The drake flew off with it, on the same night that the last bearer disappeared.
* “What would a drake want with a bell’s tongue?” :: truth 3 -> perch_drake
* “What happens to everything else, if you ring it?” :: truth 4 ; mercy 1 -> perch_cost
* “I’ll kill the drake, then.” :: ambition 2 ; mercy -1 -> perch_go
== perch_drake
tam: I’ve wondered about that. I think that he was *told* to. He’s a very obedient sort of animal, if you happen to be a thunderstorm.
-> perch_go
== perch_cost
tam: Now, nobody ever asks that until afterwards. You’re quite right. A note like that would go on for a long way. There’s a great deal of old ice in the north that’s only standing up because everybody’s agreed not to mention it. I’ve written to them. I haven’t *sent* it.
-> perch_go
== perch_go
tam: Skarn sleeps up on the high ground, north and east of here. But you’ll have to go through the Broken Dojo first. They were ours, once. Now they feed him. Their master’s called Veshna Coil, and her grandmother was one of the nine who threw Dray out.
[if voice.dray] dray: Which one? The one with the elbow?
@next perch 1
-> end

== perch_dojo
Their master’s the last one standing. She’s been the last one standing for a while. She bows to you with a broken wrist, and it’s a perfect bow.
veshna: That was untidy. You’ve got no style at all. You fight as if you’d learned it from *weather*. Who taught you?
* [if voice.dray] “Dray the Butcher.” :: truth 4 ; voice dray 4 ; flag dojo dray -> perch_d_dray
* “Nobody. I just kept getting up.” :: truth 3 ; ambition -1 ; flag dojo respect -> perch_d_up
* “Teach me what I did wrong.” :: ambition -3 ; order 3 ; flag dojo pupil -> perch_d_teach
* “Somebody who doesn’t feed children to a drake.” :: mercy 3 ; order 2 ; flag dojo shamed -> perch_d_shame
== perch_d_dray
veshna: We’ve got his handprint on our wall. It’s in the ceiling, actually. My grandmother said that he was the most gifted student they’d ever had, and that he cried when they told him to leave.
dray: I had something in my eye. It was a *monk*.
-> perch_d_end
== perch_d_up
veshna: That’s the first form. That’s the *whole* of the first form. We’ve got eleven more, and I’m starting to think that they’re decoration.
-> perch_d_end
== perch_d_teach
She looks at you to see if you’re joking. Then she spends an hour moving your feet about with a stick. It’s the most useful hour that you’ve had all year.
@kp 6
-> perch_d_end
== perch_d_shame
veshna: Goats. We feed him goats. Who told you that it was *children?*
There’s an awkward silence.
veshna: The bells were made for people who are frightened of being lied to. We thought that you could just get strong enough not to care. I’ve been strong for twenty years. I’d like to know when the second part starts.
-> perch_d_end
== perch_d_end
veshna: He’s up on the high ground. He’ll go for your left side, because everybody does. And he’s got something in his nest that hums. We’ve never been able to get near it. It makes us cry.
@grow storm.55
-> end

== perch_tongue
You climb up into the nest. It’s made of spears, and roof beams, and most of a church. In the middle of it, on a bed of moss that somebody must have carried up here a mouthful at a time, there’s the tongue of the Last Bell.
It’s tiny. It’s about as long as your finger, and there’s a bit of red thread tied round the top. The drake wasn’t hoarding it. He’d been *keeping it warm*.
first: Tell him he was very good. He was told to look after it, and he did.
[if flag.clueFirst] ithe: That is the seventh. That is the voice you told Tam about. I am writing as fast as I can.
[if !flag.clueFirst] ithe: Who said that? That was none of us. There are six of us, and I have *counted*.
[if voice.kharuun] kharuun: Nobody move.
@flag clueFirst
@flag clueTongue
@grow storm.78
-> end

== perch_cliff
It’s only a ledge. It’s on the wrong side of the cliff, with nothing under it but weather. You had to climb round with your face against the rock to get here. The sun’s going down, and it’s doing it as if nobody had ever told it to be careful.
@time 0.74
sill: There. That’s where I sat. My heels wore those two marks in the stone. I wanted you to see it with me, just once. I think that I wanted to find out if it was worth it.
[if flag.sillLetter] sill: I had their letter in my pocket the whole time. You know that. I’d take it out in the mornings and read it again, and I’d think, *tomorrow*. It really is a very good sunset.
[if !flag.sillLetter] sill: There was a letter. I never told you about that. The Tidebound wrote and asked me to come, because the sea was behaving oddly. It came in the first week of October. I sat here until the end of it, with their letter in my pocket. By the time I got there, it was the way you see it now.
@flag sillLetter
* “It isn’t worth it, Sill. But I understand why you stayed.” :: truth 5 ; mercy 4 ; voice sill 4 ; flag sill known -> perch_s1
* “You can’t do anything for them now. You could stop running, though.” :: mercy 3 ; order 3 ; voice sill 5 ; flag sill known -> perch_s2
* “It’s beautiful. That’s the worst part of it.” :: truth 6 ; voice sill 6 ; flag sill known -> perch_s3
* “I’ll carry a lot of things for you. I’m not carrying this one.” :: mercy -4 ; truth 2 ; voice sill -12 ; flag sill blamed -> perch_s4
== perch_s1
sill: Thank you. I was hoping for the second half. I didn’t think that I’d mind the first half so much.
-> perch_s_end
== perch_s2
sill: Stop running. Do you know, in two hundred years it’s never crossed my mind that it was an option.
-> perch_s_end
== perch_s3
You sit there until it’s gone. He doesn’t say anything, and he doesn’t have to. It takes eleven minutes, and it’s every bit as good as he said.
-> perch_s_end
== perch_s4
sill: No. That’s fair. I’ll take it back, then. I’ve had the practice.
-> perch_s_end
== perch_s_end
@next perch 4
-> end

== perch_end
tam: You’ve got it! Oh, look at it. I’d forgotten how small it is. You’d think that the one that breaks every lie in the world would be a great big thing, wouldn’t you?
[if flag.dojo=pupil|flag.dojo=respect] tam: And there are eleven people from the Dojo sitting on my stairs. They say they’d like to talk about the second part. I’ve put the kettle on.
[if flag.dojo=dray] tam: I’m told that they’re taking the handprint out of the ceiling, up at the Dojo. They’re going to put it on the door.
He holds it in his palm, and he doesn’t quite close his fingers over it. His hands are shaking. The question’s written all over his face, and he’s too polite to ask it.
* “Hang it up. You should be ready to ring it.” :: order 3 ; ambition 1 ; flag perch hung -> perch_e_hung
* “I’ll keep it with me until it’s needed.” :: ambition 5 ; order -2 ; flag perch kept -> perch_e_kept
* “Give it to Oswin. Give it to the one who’s most afraid of it.” :: mercy 5 ; ambition -3 ; flag perch given -> perch_e_given
== perch_e_hung
It takes four monks and a ladder. When it’s done, the bell isn’t any louder, but the whole mountain seems to be holding itself more carefully.
-> perch_e_word
== perch_e_kept
tam: In your pocket? Well. I suppose that it’s been in a nest. Do try not to sit down suddenly.
-> perch_e_word
== perch_e_given
Oswin takes it in both hands. He’s stopped crying, for once. He looks as though he’s been handed a sleeping bird.
-> perch_e_word
== perch_e_word
[if !flag.word_perch&flag.aldric=told] tam: I heard about you and the old knight in the Keep. You could have let him down gently, and you told him the truth. He asked you to write it down. That’s all that any of us are trying to do up here, you know.
[if !flag.word_perch&flag.aldric=told] @flag word_perch
[if !flag.word_perch&flag.widowEnd=truth] tam: There’s a widow in your village who tells everybody that you’re the only person who ever told her a true thing about her husband. She’s got a very carrying voice. It got all the way up here.
[if !flag.word_perch&flag.widowEnd=truth] @flag word_perch
[if flag.word_perch] tam: You’ve got our word, for what it’s worth. We’re very careful with those, for obvious reasons.
[if !flag.word_perch] tam: I like you a great deal. But I’ve got two hundred people up here who’ve never heard you say anything that hurt. If you ever need us to do something frightening, they’ll want to hear how you ring. I’m afraid that it’s done with fists.
tam: I’ll come to your table. I haven’t been downstairs in nineteen years. I’m looking forward to the *cheese*.
@gear belltongue storm.95
@gilt 30 The Last Bell
@finish perch
@grow storm.98
@count road
? roads=1 -> pas_first
? roads=2 -> pas_second
-> pas_third
// ---------------------------------------------------------------- Three clans, one table
== par_open
@finish roads
@start parley
halloran: Right. I’ve got the salt in the middle, so nobody has to ask anybody for it. I’m going to stand by the door. I’m not staying to listen. I’ve just got a lot to do by the door.
sabela: I’ll start, then, since I’m not frozen to my chair. We wake the Oldest Fire, and we walk it down the Vale road. There’s no army in the world that would stand in front of that. It’d be over by lunch.
tam: And afterwards the sky would be too hot to rain. There wouldn’t be another cloud over my mountain in anybody’s lifetime. I don’t say that to be difficult. I just thought I’d mention that it’d be the end of us.
ysolt: One finger of the wave, let go at dawn. It would snow for a day in a straight line. No fire. No ringing. Nobody even needs to be killed.
sabela: And every hearth in the Reach goes out, and my grandmother with it! You’d know all about that, wouldn’t you? You’ve got four hundred of *your* family on ice!
tam: One note, from the Last Bell. Every lie on that road would break, and they’d all go home. I could do it from my chair.
ysolt: That note would go through my people like a stone through a window.
Then all three of them stop, and they look at you. It’s quite a small room.
[if voice.ithe] ithe: Each of them is right. I have checked. It is extremely annoying.
* “The fire. We wake it.” :: ambition 3 ; order 2 ; flag act2 fire -> par_fire
* “The ice. One finger.” :: order 3 ; mercy 1 ; flag act2 ice -> par_ice
* “The bell. One note.” :: truth 4 ; flag act2 bell -> par_bell
* “None of it. I’ll stand on the road myself.” :: ambition 5 ; mercy 3 ; flag act2 none -> par_none
* “All three. At the same moment, and only as much as the other two can bear.” :: mercy 5 ; truth 3 ; order 2 ; flag allthree -> par_all
== par_fire
Sabela doesn’t cheer. She’d thought that she would. She looks across the table at the old man, and she can’t find anything to do with her hands.
sabela: I’m sorry, Tam. I’ll… I’ll send you some *bread*.
tam: That would be lovely. No, no, it’s quite all right. We’ve had a very good run of clouds.
-> par_road
== par_ice
ysolt: Then I shall ask them. I would like it to be written down that I did not want to.
sabela: I’ve got to go home. I’ve got to go home and put blankets on everything. How long have I got?
Nobody knows how to answer that. She’s gone before anybody can try.
-> par_road
== par_bell
ysolt: I see.
She stands up, and she straightens her sleeves.
ysolt: I shall need to be there when it falls. They will be confused. Somebody ought to be standing in the water who knows all their names.
[if flag.linnea] ysolt: You have one of them. I would be glad if you would say it, at the time. Out loud.
-> par_road
== par_none
sabela: On your *own?* Have you been drinking? Was it mine?
tam: The bell in my sleeve hasn’t rung, my dear. They mean it.
ysolt: Then you are either very kind or very proud, and I do not believe that you know which. We will be watching from the hill. All of us. I think that is the first thing we have ever agreed on.
-> par_road
== par_road
@next parley 5
halloran: They’ve been counted from the wall. There’s ten thousand of them, on the Vale road, and they’ll be here by the day after tomorrow. It’s the First Hand who’s in charge. That’s General Ostler. She’s never lost anything. She’s never even lost a *glove*.
-> end
== par_all
Nobody says anything for a moment. It’s the look you’d get if you’d suggested that they all share a toothbrush.
tam: It could be done. A fire that’s only half awake. A finger that’s only half lifted. A note that’s only as loud as a spoon on a cup. Any one of them would be useless. All three at once, though…
sabela: And if any one of us goes a hair too far, because they’ve got frightened, then the other two are finished. We’d have to *trust* each other. I don’t even trust him with the salt.
ysolt: No. But we do not have to trust each other. We would each only have to trust one person.
? flag.word_kiln&flag.word_veil&flag.word_perch -> par_all_ok
[if flag.word_kiln] sabela: Well, you’ve got mine. You sat up with it. I gave you my word, and I don’t have a spare.
[if !flag.word_kiln] sabela: I can’t ask my lot to do this for somebody they’ve only heard about. Rusk’ll want a word with you, outside. It’ll be a word with a hammer in it.
[if flag.word_veil] ysolt: You have ours already.
[if !flag.word_veil] ysolt: My people will need to see what you can carry. Halvard has asked to be the one who finds out. He asks that you do not take it personally.
[if flag.word_perch] tam: And ours. Oswin would never forgive me.
[if !flag.word_perch] tam: Oh dear. It’ll have to be the fists, then. Veshna’s been doing stretches since breakfast.
@next parley 1
-> end
== champ_kiln_ask
sabela: She’s out by the north road, and she’s warmed up. She’s fighting for forty people who’d like to believe in you. Go and give them a reason.
* “I’m ready.” -> champ_kiln_go
* “I need a little longer.” -> end
== champ_kiln_go
@tele 43 292
rusk: No hard feelings. If you win, I’ll follow you into a snowstorm with a lit match. If you don’t, then I’m going to feel *terrible* about this.
@boss champ_kiln 41 280 =83
-> end
== champ_kiln_won
rusk: All right! All right. That’ll do. You had me twice there, and you didn’t finish it. Everybody saw. I don’t have to say a thing to them.
@flag word_kiln
@next parley 2
-> end
== champ_veil_ask
ysolt: Halvard is waiting on the north road. He once carried a boat for nine miles, because it was tired. Please be careful with each other.
* “I’m ready.” -> champ_veil_go
* “I need a little longer.” -> end
== champ_veil_go
@tele 43 292
halvard: I’m not going to talk much. I’m going to push, and you’re going to push back. We’ll both know.
@boss champ_veil 41 280 =84
-> end
== champ_veil_won
halvard: Hm. Yes. You could carry it.
He picks up his hammer. He thinks about it. Then he takes off his gloves and gives them to you. They’re enormous, and they’re very warm.
@flag word_veil
@next parley 3
-> end
== champ_perch_ask
tam: She’s out on the north road, standing on one leg. It’s supposed to make you nervous. I find that it helps to imagine her as a heron.
* “I’m ready.” -> champ_perch_go
* “I need a little longer.” -> end
== champ_perch_go
@tele 43 292
veshna: You’ve had some time to practise. So have I. This time I’m not going to be *tidy*.
@boss champ_perch 41 280 =84
-> end
== champ_perch_won
veshna: You rang true. I hit you eleven times, and every single time you sounded exactly like yourself. I’ll tell them. They’ll hear it in me.
@flag word_perch
@next parley 4
-> end
== par_all_done
halloran: They’re still in there. They’ve been in there for *hours*. There was some shouting, and then there was a noise that I thought was more shouting, and I think it was laughing. I’ve taken them another cheese.
-> par_all_ok
== par_all_ok
sabela: As much as a kettle needs, and not one bit more. I can hold her to that. I’ll hold her hand.
ysolt: Half of one finger. I shall count for them. They like it when somebody counts.
tam: And I’ll ring it as if there were a baby asleep in the next room.
They all put their hands on the table. One’s hot, one’s cold, and one’s shaking, and nobody says anything clever.
[if voice.oressa] oressa: I tried to get those three to sit down together for eleven years. I did it with a shield. I never once thought of asking *nicely*.
@flag act2 all
@gilt 40 The hard way
-> par_road

// ---------------------------------------------------------------- The Vale road
== road_start
@time 0.27
@film vale
@cut march
The Concord comes down the Vale road at sunrise, and it’s in step. You feel it in your knees before you can see it. There are ten thousand of them, and there’s a woman on a grey horse in front, and she stops when she’s near enough to be polite.
ostler: Good morning. I’m General Ostler. I’m the First Hand of the Concord, and I’m obliged to ask you to surrender. I should like to be able to write down that I asked nicely.
ostler: I’ve got thirty years of the High Marshal’s orders in that wagon. I’ve filed every one of them. Do you know, there’s only one that he’s ever written in his own hand? It says, *bring them back alive.* It doesn’t say who.
[if in.corvane] ostler: Captain Hest. You look well. I kept your desk for you. I don’t know why.
[if in.corvane] corvane: Please don’t make me do this, ma’am. You taught me how to sharpen a pencil.
* “Turn round, General. Take them home.” :: mercy 5 ; order -1 -> road_home
* “Does it bother you that he won’t say who?” :: truth 5 -> road_who
* “You can write down that I said no.” :: order -3 ; ambition 3 -> road_no
== road_home
ostler: I’d like that very much. A good half of them have got the wrong boots. But I’ve never disobeyed an order, and I’m sixty-one, and I’m afraid that I wouldn’t know how to start.
-> road_fight
== road_who
ostler: It has done, for some years. I put it in a drawer. You’d be surprised at what one can put in a drawer.
-> road_fight
== road_no
ostler: I’ll put *declined*. It’s a better word for the records.
-> road_fight
== road_fight
[if flag.act2=fire] @cut fire
[if flag.act2=ice] @cut ice
[if flag.act2=bell] @cut bell
[if flag.act2=none] @cut none
[if flag.act2=all] @cut all
[if flag.act2=fire] The sun comes up in the east. Then, next to it, something else does. The whole ridge goes gold, and there are people walking down the hill with their arms open, singing. Behind them there’s a very old woman made of light, in her slippers.
[if flag.act2=ice] It begins to snow. It snows in one straight line, right down the middle of the road, as though somebody had drawn it with a ruler. Ten thousand people look down at their boots.
[if flag.act2=bell] One note comes down from the mountain. It isn’t loud. A boy in the front rank says, quite clearly, *I don’t want to be here.* Then the man next to him says it too. All along the road, swords start to ring, and then to crack.
[if flag.act2=none] Nothing happens. There’s no fire, and no snow, and no bell. There’s a road, and there’s you on it. Up on the hill, three people who can’t stand each other are holding hands.
[if flag.act2=all] It gets warm, and then it snows, and then there’s a sound like a spoon on a cup. It isn’t much of anything. It’s only that all ten thousand of them stop walking, at the same moment, and look up. They look like people who’ve just remembered that they left something on the stove.
@cut step
The ones at the front come at you anyway. They’re the ones who’ve got the most to be frightened of.
@cut rush wait
[if flag.act2=none] @wave vale concord,lancer,concord,concord_archer,lancer,concord_champion 8 150 =83
[if flag.act2=fire|flag.act2=ice|flag.act2=bell] @wave vale concord,lancer,concord,concord_archer,concord,lancer 8 150 =81
[if flag.act2=all] @wave vale concord,concord,concord,concord_archer,concord,concord 8 150 =80
@next parley 6
-> end
== road_two
@film ostler
ostler: That’s enough. Stand down, all of you. I won’t have it said that I sent children.
@cut down
She gets off her horse, and she gives the reins to somebody. She takes off her spectacles, and she folds them up, and she puts them away in a case.
ostler: I’ll have to do this one myself, I’m afraid. Do forgive me if I’m rusty. It’s been mostly paperwork.
kharuun: Do not be fooled. That one is not rusty.
@cut draw wait
[if flag.act2=none] @boss ostler 8 140 =85
[if !flag.act2=none] @boss ostler 8 140 =83
-> end
== road_end
@film form
@cut sits
The General sits down in the road. She’s lost, and she looks round for the place where that’s supposed to be written down.
ostler: Well. That’s new. I’m going to need a different form.
* “Go home, General. That’s all. Just go home.” :: mercy 6 ; flag ostler home -> road_e1
* “Take him a message. Tell him to come himself.” :: ambition 4 ; order 2 ; flag ostler message -> road_e2
* “Open the wagon. I want to read his orders.” :: truth 7 ; flag ostler orders -> road_e3
* “You’d have marched them through Hollowmere. All of them. In step.” :: mercy -4 ; order 3 ; voice dray 2 ; flag ostler shamed -> road_e4
== road_e1
ostler: Just like that? Do you know, I believe I’ve got a sister in the Vale. I’ve been sending her a card every winter. I’ve never told her that I live up the road.
-> road_e_end
== road_e2
ostler: I’ll tell him. I ought to warn you, he won’t bring an army. He only ever used an army because he hoped that somebody would come out and *stop* it.
-> road_e_end
== road_e3
@cut pages
There are eleven thousand pages, and they’re all in the same neat clerk’s writing except for one. That one’s old, and it’s been folded and unfolded until it’s nearly in quarters. It says, *Bring them back alive.* Somebody has pressed so hard on the word *them* that the pen’s gone through.
ithe: *Them.* It has said so for thirty years, and everybody believed that it was a slip of the pen.
@flag clueThem
-> road_e_end
== road_e4
ostler: Yes. I would have. I’d have made sure that they kept off the flower beds.
She says it quite quietly. Then she hears herself, and her face does something that it hasn’t done in a very long time.
-> road_e_end
== road_e_end
@cut home wait
@gear ostlerseal =84
@gilt 50 Act Two complete
@finish parley
@grow =84
@flag act2done
-> pas_act3
`;
