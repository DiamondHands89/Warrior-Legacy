/** Prologue and Act One. Format: docs/STORY_FORMAT.md */
export const ACT1 = `
== intro
Thirty years ago the last bearer of the Mantle disappeared. Some people say he died and some say he ran, and both sides will charge you for the details.
The clans went to war over who should carry it next. By the time they finished, there was hardly anybody left to carry it.
Then the dead started getting up again, still hungry for whatever they had wanted when they were alive. People call them the Hollow.
As for you, somebody found you as a baby in a field of broken shields, tucked inside a helmet. Nobody has ever worked out why.
@act Prologue | Nobody
@start scrap
-> end

== maeve_start
maeve: There you are, {name}. The reeve’s been round again. We’re forty-one crowns short on the levy, and the Concord is coming to collect it today.
maeve: If we can’t pay, they’ll take five of us instead. They took the Aldous boys last spring, and all we ever got back was one letter.
* I’ll find the forty-one crowns. :: mercy 3 -> maeve_plan
* Then let them come. We could refuse. :: order -3 ; ambition 2 -> maeve_refuse
* That sounds like the reeve’s problem. :: order -2 ; mercy -2 -> maeve_problem
* What happens to the people they take? :: truth 3 -> maeve_ask

== maeve_refuse
maeve: The next village over tried that. You’ll notice we don’t have a next village over any more.
-> maeve_plan
== maeve_problem
maeve: It is, and he’ll solve it by picking people with no family to make a fuss. You were found in a field, love. Have a think about where that puts you on his list.
-> maeve_plan
== maeve_ask
maeve: The lucky ones get a spear and a place in the front line. The rest go north to dig something up for the Marshal, and nobody who goes digging has ever written home.
-> maeve_plan

== maeve_plan
maeve: There’s still iron lying about at the Broken Shields, out past the west pasture. Garrick buys it by weight, and he doesn’t ask who it used to belong to.
maeve: Just be home in time for supper. It’s only turnips, but I’ve already peeled yours.
@next scrap 1
@flag begun
-> end

== pell_start
pell: Morning! Maeve’s looking for you. I’d come out digging with you, but I turned nineteen on Tuesday, and now the reeve wants me to stay where people can see me.
pell: He said it like it was nothing to worry about, so I’m trying not to worry about it. How am I doing?
-> end

== pell_mantle
pell: Since when have you had a tat— did it just move? I’m sure it just moved.
pell: Can I touch it?
@flag pellSaw
* Better not. I think it bites. :: mercy 2 -> pell_m1
* Go on, then. :: order -2 ; mercy -1 -> pell_m2
* It belonged to a dead man, and it talks to me. :: truth 4 -> pell_m3
== pell_m1
pell: Of course it does. Why is it always the good ones that bite?
-> end
== pell_m2
sill: Oh, let him have a go. What’s the worst that could happen?
ithe: I have a list of the worst that could happen. It starts on page ninety.
He puts one finger on the edge of it. For a moment he looks like somebody remembering a very long life. Then he laughs, and is sick on his own boots.
pell: That was brilliant. I’m never doing it again.
-> end
== pell_m3
pell: Does it say anything about me?
maelis: Tell him we think he’s very handsome. It costs you nothing, and look at the poor boy.
pell: You know what, don’t tell me. I’m going to go and stand over there for a bit.
-> end

== dig_two
There is a hand under the rust. It’s still holding the shield up.
You tap the ground behind it, where the rest of the soldier ought to be, and it sounds hollow.
* Pry the shield loose. Iron is iron. :: ambition 2 ; mercy -2 ; gold 30 -> end
* Leave the soldier their shield. :: mercy 3 -> end
* You don’t know any prayers, so say hello instead. :: mercy 2 ; truth 2 -> end

== collapse
@sfx boom
@shake
On the third swing the ground gives way, and you go down with it.
@next scrap 3
@enter forgotten
-> end

== mantle_find
@film mantle
@cut hall
At the end of the hall a man is sitting against the wall with his knees drawn up, as if he’d sat down to wait for somebody.
@cut hand
He has been dead for a very long time. One hand is spread flat on the stone beside him, over a small mark that somebody has cut there: six fine red lines, tied in a knot. Everything else down here is grey with dust, and the mark isn’t.
@cut breath
The mark is breathing.
* Close his eyes, and lay your own coat over him first. :: mercy 6 ; flag foundHow covered -> mantle_two
* Search him. The dead don’t have to pay levies. :: ambition 3 ; mercy -3 ; gold 45 ; flag foundHow robbed -> mantle_coin
* Sit down and keep him company for a minute. :: truth 4 ; ambition -2 ; flag foundHow sat -> mantle_sat
* Leave it alone. Nothing carved into a stone should be breathing. :: ambition -5 ; order -2 ; flag foundHow refused -> mantle_refuse

== mantle_coin
@cut purse
You find a purse with forty-five crowns in it, which is more than the whole levy. He must have sat here and died without spending any of it.
@cut empty
When you look up again, the stone is bare. The mark is on your forearm. You’re fairly sure that you only took the purse.
-> mantle_on
== mantle_sat
@cut sit
It’s quiet down here, and it seems rude not to talk, so you tell him about the levy, and Maeve, and the turnips.
@cut warm
When you get up to go, your arm is warm.
-> mantle_on
== mantle_two
@cut coat
Your coat covers most of him. When you move his hand, to tuck it in, there’s nothing underneath it but stone. It feels like a fair trade, although you hadn’t meant it as a trade until you noticed what was on your arm.
-> mantle_on
== mantle_refuse
@cut leave
You turn around and walk away, which is what any sensible person would do.
@cut sleeve
Ten steps later you realise that your arm is warm, that your sleeve has rolled itself up to the elbow, and that you never felt it happen.
-> mantle_on

== mantle_on
@cut burn wait
@mantle
@codex mantle
@cut flare wait
@cut arm
It’s about as big as a crown piece: six fine lines in a knot, cut into your forearm as neatly as if they’d always been there, with a small empty space in the middle. It doesn’t hurt. It glows a little, and then it clears its throat.
oressa: Oh, no. It’s only a child.
kharuun: It is an arm, and we have made do with worse. We made do with yours.
ithe: Let me get this down. Date unknown, name unknown, and under “how they found us” I am writing “fell through the ceiling.”
dray: This one’s hungry, though. You can feel it. I like that.
maelis: Stop crowding, all of you, you’ll scare them off. Hello, dear. We used to be people. I promise it’s less alarming once you get to know us.
sill: It washes off, by the way. At least, that’s what we all thought at first.
@cut hide
You pull your sleeve down over the mark. The sleeve rolls itself back up again.
kharuun: No. We are not a thing that one keeps up a sleeve.
ithe: They call it the Mantle, because the first man to write about it had only heard that it was something you put on. I have been trying to have that corrected ever since.
ithe: To be accurate, it will not give you anything. It makes room inside you, and sooner or later it will ask you to put something there.
oressa: Then we may as well ask now, while there’s nothing on fire. What is it you want, {name}? More than anything?
@cut ask
* I want to stop them ever taking someone from my village again. :: mercy 6 ; order 3 ; voice oressa 14 ; flag hunger safe -> mantle_go
* I want to be somebody. I’m tired of being the baby from the field. :: ambition 8 ; voice kharuun 14 ; flag hunger name -> mantle_go
* I want to see what’s over the hill, and owe nobody for it. :: order -6 ; ambition -3 ; voice sill 14 ; flag hunger road -> mantle_go
* I want to know who left me in that field. :: truth 8 ; voice ithe 14 ; flag hunger truth -> mantle_go
* I want the people who did this to us to pay for it. :: mercy -6 ; order -2 ; voice dray 14 ; flag hunger blood -> mantle_go
* Nothing. I’m fine. Please go away. :: truth -7 ; voice maelis 14 ; flag hunger lie -> mantle_lie

== mantle_lie
maelis: Oh, that was a terrible lie. I’m going to enjoy you.
-> mantle_go
== mantle_go
@cut wake
Somewhere up ahead, something very large hears the six of them talking, and gets to its feet.
@cut go wait
@surge
@toast Your Surge gauge is full. Press {surge.1}, or tap the mark, to let it out.
? flag.wardenDead -> mantle_late
@next scrap 4
-> end
== mantle_late
@next scrap 5
-> end

== levy
corvane_npc: Reeve Dobbin, we agreed on three hundred and ten crowns. This is two hundred and sixty-nine, and one of them is a button.
dobbin: Captain, if you could only give us until the harvest…
corvane_npc: I gave you until the harvest last year. I am sorry, but it will have to be five people. You, there. You look about nineteen.
pell: I’m quite small for it, though, sir. Ma’am. Captain.
[if v.oressa>=1] oressa: I held a city gate for nine days once. I’d be happy to hold this square with you, if you want it held.
[if v.kharuun>=1] kharuun: She is good at her job, and that is rarer than you think. Do not kill her. Offer her a better job.
[if v.dray>=1] dray: There’s only three of them, and that armour’s got nothing under the arms.
Captain Hest looks past Pell and notices you, and then notices the mark on your arm. She stops writing.
* [if gold>=41] Pay the forty-one crowns. :: gold -41 ; mercy 6 ; order 3 ; flag levy paid -> levy_paid
* “You’re not taking anyone.” Draw your weapon. :: mercy 2 ; order -7 ; ambition 3 ; flag levy fought -> levy_fight
* “We’re exempt this year. The writ came last week.” (It didn’t.) :: truth -8 ; mercy 3 ; voice maelis 5 ; flag levy lied -> levy_lie
* “Take me, and leave the rest of them alone.” :: mercy 6 ; ambition -5 ; truth 3 ; flag levy offered -> levy_offer
* Hold up your arm. “You know what this is, don’t you? Then kneel.” :: ambition 9 ; order 4 ; mercy -2 ; voice kharuun 5 ; flag levy commanded -> levy_command
* “Take the boy. He’s got a strong back. Just leave the others.” :: mercy -8 ; order 4 ; flag levy gave ; flag pellGone -> levy_gave
* Say nothing, go indoors and have your supper. :: mercy -4 ; ambition -5 ; order -3 ; flag levy walked ; flag pellGone -> levy_walk

== levy_paid
You count it out onto the edge of the well. It’s the most money you’ve ever had, and you had it for about an hour.
corvane_npc: Three hundred and ten. Thank you. Your village is square with the Concord until spring, Reeve.
corvane_npc: Now, about you. Do you have any idea what that is on your arm?
* “It’s a birthmark.” :: truth -3 -> levy_warn
* “It says it used to be people.” :: truth 4 -> levy_warn
== levy_warn
corvane_npc: I have a standing order concerning a red mark, about so big, in the shape of a knot. Luckily for both of us I have not seen one today, because if I had, I would be obliged to do something about it.
corvane_npc: Keep your sleeve down when the next captain comes through. Most of them are not nearly as tired as I am.
-> levy_done

== levy_fight
corvane_npc: Oh, for pity’s sake. All right, if we must. Nobody is to be killed over forty-one crowns, and that includes you, with the glowing arm.
@next levy 1
@wave levyfight concord,concord_archer,concord 3 672 4
@toast Swipe or flick the mouse sideways to pass your lock from one foe to the next.
-> end
== levy_won
corvane_npc: That’s enough. Get up, all of you. You’ve been beaten by one person with a farm for a training ground.
corvane_npc: My report will say that the village was empty, the reeve was not at home, and three of my men fell off their horses.
corvane_npc: That will hold for about a month, until it reaches somebody who has met me. I suggest you use the month.
dray: You had plenty of time to finish them off. I just want you to know that I noticed.
[if v.oressa>=1] oressa: All three of them get to go home tonight. Hold on to that part. It’s the part that matters.
-> levy_done

== levy_lie
corvane_npc: Did it? And who signed it?
maelis: Say it was the Marshal’s Office of Revenue. They replace the clerk every few months, so nobody can ever check.
you: The Marshal’s Office of Revenue. It must have been a new clerk. The handwriting was awful.
corvane_npc: It is always awful. I sometimes wonder whether they hire for it.
She looks at you for a long moment, and you can see her deciding not to know something.
corvane_npc: I shall have to confirm it, and that takes about five weeks. I am a patient woman, but I do always finish my paperwork.
-> levy_done

== levy_offer
corvane_npc: You would volunteer? One of you, in place of five?
corvane_npc: I have been doing this for nine years, and nobody has ever offered. Do you know how to use a sword?
you: Not really, no.
corvane_npc: Then you are no use to me yet. Report to the muster at Marrowgate when you’ve learned, and I’ll write the other four down as sick.
oressa: That was a brave thing to do, and also a very stupid one. I never did learn how to do one without the other.
-> levy_done

== levy_command
The square goes very quiet. One of the soldiers has actually gone down on one knee, and is now pretending to look for something in the gravel.
corvane_npc: Get up, Harl.
kharuun: There. Did you feel how easily that came? You hardly had to raise your arm.
corvane_npc: I have met two people who talk the way you just did. One became the High Marshal, and the other is buried under a keep. I’m going to leave your levy unpaid, because I’d like to be a long way off when you find out which one you are.
-> levy_done

== levy_gave
Nobody says anything. Pell looks at you, and then down at his hands, as if he’s only now learned what they’re worth.
pell: It’s all right. I was probably going to go anyway. I’d been thinking about it.
corvane_npc: One, then, instead of five. I’ll take it. I don’t have the stomach for any more of this today.
ithe: Pell Marsh, aged nineteen, the carter’s son. I am only writing it down because somebody ought to.
[if v.dray>=1] dray: See? Nice and easy.
-> levy_done

== levy_walk
You shut the door behind you. The turnips are good. Through the wall you hear names being read out, then a chair going over, and then horses.
sill: You didn’t start the war, you know. You’re allowed to eat your supper.
oressa: They took five people. I counted, since you didn’t.
-> levy_done

== levy_done
@next levy 2
@sfx door
-> end

== maeve_night
[if flag.levy=paid] maeve: Forty-one crowns, all at once, on the edge of the well. I’ve never seen you put forty-one of anything anywhere. Sit down, love, before I start asking where you got it.
[if flag.levy=fought] maeve: I raised you better than to go hitting soldiers in the middle of the square. If you’re going to do it, do it where people can’t see.
[if flag.levy=lied] maeve: “It must have been a new clerk.” I nearly choked. I had to go and stand behind the door.
[if flag.levy=offered] maeve: You’d have gone with them, just like that. You’d have gone, and I’d have been the one sat here with a letter.
[if flag.levy=commanded] maeve: So we’re telling captains to kneel now, are we? You’ve still got turnip on your chin.
[if flag.levy=gave] maeve: I’m not going to say anything about Pell. I’m just going to stand here until you’ve worked out what I’m not saying.
[if flag.levy=walked] maeve: They took Pell, and both the Hask girls, and old Tam’s two boys. You were sat in here eating.
maeve: Now then, that thing on your arm. My mother used to tell me about one just like it.
maeve: She said the man who had it could hear what everybody around him wanted. She made it sound like the saddest thing in the world.
* Tell her about the voices. :: truth 5 -> maeve_n1
* “It’s just a scratch, Maeve.” :: truth -4 -> maeve_n2
* “Where did you really find me?” :: truth 3 ; voice ithe 3 -> maeve_n3
== maeve_n1
maeve: There are six of them in there? Goodness. Do they need feeding?
oressa: Tell her thank you. It’s been a very long time since anybody asked us that.
-> maeve_n4
== maeve_n2
maeve: It’s just a scratch, and it just turned itself round to face my fire. All right, love. You tell me when you’re ready.
-> maeve_n4
== maeve_n3
maeve: In the shield field, inside a helmet. That part’s true, and I’ve always told you so.
maeve: What I never told you is that you weren’t crying. You were sitting up, wide awake, as if somebody was telling you a story.
ithe: I would prefer not to comment on that at present.
-> maeve_n4
== maeve_n4
maeve: There’s a doctor in Marrowgate who studies the Hollow. If anybody knows what that thing is, it’ll be somebody like him. You can set off in the morning.
The lamp flickers and leans over sideways. Outside, every dog in Hollowmere stops barking at the same moment.
@time 0.93
@finish levy
@start night
-> pas_night

== night_start
@time 0.93
They’re coming up through the south pasture, and they aren’t in any hurry. Some of them still have mud on them from the field you dug this morning.
? flag.mantle -> night_start2
-> night_fight
== night_start2
dray: Oh, look, visitors.
ithe: They have not come for the village. They can smell the thing they lost, and I am afraid it is on your arm.
oressa: Then stand somewhere they can all see you, and keep well away from the houses.
-> night_fight
== night_fight
@next night 1
@wave nightwave thrall,thrall,hound,thrall,hollow_archer 4 712 5
-> end
== night_two
[if flag.levy=paid|flag.levy=fought] Garrick and the reeve have come out to help, sharing one door between them as a shield. Nobody asked them to.
[if flag.levy=gave] All the doors stay shut. You can see faces at the edges of the curtains.
[if flag.levy=walked] All the doors stay shut. You can see faces at the edges of the curtains.
More of them are coming along the mill road. One is wearing a crown made out of a barrel hoop.
@wave nightwave2 thrall,hollow_archer,thrall,hound,hound -18 676 6
-> end
== night_after
The last one sits down in the road, like a man at the end of a long shift. It looks up at you and asks, quite clearly, “Are we finished?”
* “You’re finished. You can go home.” :: mercy 5 ; truth 1 ; voice oressa 3 -> night_a1
* Take its head off, to be sure. :: mercy -4 ; order 2 ; voice dray 4 -> night_a2
* “What was it you wanted?” :: truth 5 ; voice ithe 3 -> night_a3
* Step past it. There’s a whole village to check on. :: order 4 -> night_a4
== night_a1
Its shoulders drop, and it lets out a long breath. You didn’t know until now that they could be relieved.
-> night_a4
== night_a2
dray: That’s a good habit. You’d be surprised how many people skip it.
-> night_a4
== night_a3
It has to think about it. “I said I’d be home by harvest,” it says at last, and then the light in its chest goes out.
ithe: I believe I have that one written down somewhere. Give me a while, and I’ll find you his name.
-> night_a4
== night_a4
There’s a crash from the barn by the mill road, followed by a deep voice apologising to a hinge.
@next night 3
-> end

== brannoc_found
A very large man is standing in the barn doorway with a hammer in one hand and most of the door in the other. There are three dead Hollow on the floor behind him. He looks mortified.
brannoc_npc: I was going to fix that before anyone saw it. I came in here for a night’s sleep, three Hollow turned up, and the door got between them and my hammer. I’ll have it back up by morning.
brannoc_npc: I’m Brannoc Vale. I used to be with the Fourth Hammers. If the Concord sent you, I’d rather you arrested me after I’ve finished the door.
kharuun: A deserter. He could be useful. A man who has run away once is always looking for a reason to stop.
[if v.oressa>=5] oressa: Look at where he was standing. He put himself between them and the houses, and he doesn’t even know who lives here.
* “You held this barn by yourself. That’s good enough for me. Come along.” :: mercy 5 ; bond brannoc 12 ; flag brannoc friend ; recruit brannoc -> bran_join
* “Why did you run?” :: truth 4 ; bond brannoc 6 -> bran_why
* “You can work off that door on the road. You answer to me now.” :: order 4 ; ambition 4 ; flag brannoc sworn ; recruit brannoc -> bran_sworn
* “The Concord pays well for deserters.” :: mercy -7 ; order 6 ; flag brannoc sold ; gold 200 -> bran_sold
* “I never saw you. Go on, get out of here.” :: order -4 ; ambition -3 ; flag brannoc freed -> bran_free
== bran_why
brannoc_npc: There was a village called Tolley that had been hiding its grain. We were ordered to burn it, with the grain and the people still inside, so that the next village would be more honest.
brannoc_npc: They gave me the hammer because somebody had to nail the doors shut. That was my part in it.
brannoc_npc: I nailed four of them. Then I put the hammer through my lieutenant’s foot, and I walked north until I ran out of road.
* “Four doors.” :: truth 3 ; bond brannoc 3 ; flag brannoc friend ; recruit brannoc -> bran_four
* “You did what you could.” :: mercy 4 ; truth -2 ; flag brannoc friend ; recruit brannoc -> bran_could
* “Then you owe the world four doors. Come and pay it back.” :: order 4 ; mercy 2 ; bond brannoc 6 ; flag brannoc sworn ; recruit brannoc -> bran_owe
== bran_four
brannoc_npc: Aye, four. Most people hear that story and tell me it can’t have been as many as that. Thank you for not doing it.
-> bran_end
== bran_could
brannoc_npc: I didn’t, though. But it’s kind of you to say so, and you nearly sounded as if you meant it.
-> bran_end
== bran_owe
He thinks about that for a while. Then he nods, like a man who’s finally been told where to put something heavy.
brannoc_npc: Aye. I could do that.
-> bran_end
== bran_join
brannoc_npc: Just like that? You don’t even want to know what I did? You should really be more careful about who you take in.
-> bran_end
== bran_sworn
brannoc_npc: That’s fair. I’ve taken orders from worse people than you, and at least you haven’t got the moustache.
-> bran_end
== bran_sold
He doesn’t fight you. He sets the door down very gently, and holds out his wrists.
brannoc_npc: There’ll be a patrol along at first light. Tell them I came quietly, would you? It goes easier on the village that way.
oressa: I don’t have anything to say to you.
dray: Two hundred crowns, just for talking. That’s good money.
ithe: “Brannoc Vale” and “two hundred crowns.” I have written them next to each other, so that you can look at them.
-> bran_end
== bran_free
brannoc_npc: That’s decent of you. I’ll see to the hinge on my way out.
By morning the door has been mended. It’s a better door than it was before.
sill: You see? Sometimes you can just let people leave, and nothing terrible happens.
-> bran_end
== bran_end
@time 0.3
@finish night
@start road
maeve: Marrowgate’s a day’s walk north, if you don’t dawdle. I’ve packed you some bread. If anybody tells you how good it is, don’t trust them.
@item meal 2
@act Act One | The Quiet Ward
-> pas_road

== purse_cut
Marrowgate smells of salt and horses, and of something sweet that’s being used to cover up something else.
A girl with a bow bumps into your shoulder, apologises very nicely, and disappears into the crowd. A moment later you notice that your purse has gone with her.
[if in.brannoc] brannoc: That lass has just robbed you. I’d have said something sooner, but I was too busy admiring how well she did it.
maelis: She did that left-handed, while making eye contact. Oh, she’s good. Go and find her.
@flag met_sera
@next road 2
-> end

== sera_caught
sera_npc: All right, you’ve got me. In my defence, you walk like somebody who’s never been robbed before, and I thought you might like the experience.
sera_npc: I’m Sera Quill. Here’s your purse back. It’s a bit lighter than it was, because I was hungry, and the pie man was standing right there.
[if v.maelis>=3] maelis: I’ve been listening very closely, and I think the only true part of that was the pie.
* “Keep it. You clearly need it more than I do. Get something to eat.” :: mercy 5 ; gold -20 ; bond sera 8 ; flag sera fed -> sera_fed
* “You’re wasted on purses. I need someone who can get into places.” :: ambition 4 ; order -3 ; bond sera 12 ; flag sera hired -> sera_join
* “Teach me how you did that.” :: truth -2 ; order -4 ; bond sera 14 ; flag sera taught ; recruit sera -> sera_teach
* Call the guard. :: order 7 ; mercy -2 ; flag sera jailed ; gold 60 -> sera_jail
* “Who do you owe money to?” :: truth 5 ; bond sera 6 -> sera_owe
* “I’ll give you a ten-second head start.” :: mercy -3 ; order -3 ; voice dray 3 ; flag sera chased -> sera_run
== sera_owe
The smile goes away all at once, like a shutter coming down.
sera_npc: Who says I owe anybody anything? Fine. It’s my brother. He’s in the doctor’s ward, and it costs me ten crowns a week to keep him in the good room.
sera_npc: They haven’t let me in to see him since autumn. Every time I ask, they tell me he’s resting.
ithe: Nobody needs to rest from autumn until spring.
* “Then let’s go and see him together.” :: mercy 5 ; truth 2 ; bond sera 10 ; flag seraBrother ; flag sera sworn -> sera_join
* “I’ll ask about him. You stay out of sight.” :: order 2 ; mercy 2 ; bond sera 5 ; flag seraBrother ; flag sera asked -> sera_wait
== sera_fed
sera_npc: You’re not supposed to do that. You’re supposed to shout at me, and then I get to feel clever. You’ve ruined it.
sera_npc: No, I’m not taking charity from you. I’ve seen what’s in your purse. I’ll come along and work it off, and I’d like to see you stop me.
@recruit sera
-> sera_done
== sera_join
sera_npc: All right, I’m in. There’s just the small matter of my share. I want a third of whatever we win, in every fight I’m there for.
sera_npc: You’d be getting your money’s worth. I get good at things very quickly when somebody’s paying me to.
[if v.maelis>=3] maelis: I do wonder what she’d do with a no. I don’t think she gets very many of them.
* “A third it is.” :: ambition -2 ; bond sera 6 ; flag share third ; recruit sera -> sera_third
* “No. You don’t get a third.” :: truth 1 -> sera_refuse
== sera_third
sera_npc: You’re not even going to haggle? I had a whole speech ready. It had a sad bit in the middle.
sera_npc: A third, then. I’ll take mine out before you’ve counted it, so that you won’t have to watch.
-> sera_done
== sera_refuse
sera_npc: No? Just like that? People usually tell me yes, and then lie about what was in the chest.
She looks at you for a while, as if you were a kind of lock she hadn’t come across before.
* “Come along anyway. I’d rather tell you no than cheat you.” :: truth 3 ; bond sera 10 ; flag share none ; recruit sera -> sera_respect
* “You’re greedy, and I don’t travel with greedy people.” :: order 3 ; mercy -2 ; bond sera -8 ; flag sera greedy -> sera_away
== sera_respect
sera_npc: Nobody’s been that honest with me about money since I got here, and I’ve worked for two priests and a bank.
sera_npc: Fine, I’ll come, and I won’t take a share. It isn’t because I like you. I respect you, which is much more annoying.
-> sera_done
== sera_away
sera_npc: Greedy? I asked you for a third. Greedy people ask for half.
[if flag.seraBrother] sera_npc: I’ll go and see about my brother by myself, then. I’m used to it.
She walks off into the crowd. You check your purse. It’s still there, and so is everything in it, which feels a bit like an insult.
ithe: I have written it down as a saving. I’m not sure that it was one.
-> sera_done
== sera_teach
sera_npc: You bump them with the shoulder you’re *not* using, and then you look sorry. Looking sorry is the hard part. Most people haven’t had enough practice.
sera_npc: You’re going to need a lot of supervision. I’d better come with you.
-> sera_done
== sera_wait
sera_npc: You’ll ask, and they’ll tell you he’s resting, and then you’ll come and find me. I’ll be around. You won’t see me, but I’ll be around.
@flag seraLater
-> sera_done
== sera_jail
She doesn’t try to run. As the guards take her arms she looks at you once, not even angrily, the way you’d look at a face you were planning to remember.
sera_npc: While you’re feeling helpful, ask the doctor about the good room. It’s on the third floor. Then go outside and count how many floors that building has.
-> sera_done
== sera_run
She’s over the wall before you get to four. You hear her take somebody’s washing line down with her on the other side, and then you hear her laughing.
dray: You only had to count to one, you know.
-> sera_done
== sera_done
@finish road
@start ward
-> pas_ward

== morrow_meet
morrow_npc: You’re tracking mud across my floor. Never mind. I assume you’re here about the arm. Everybody who has come in today has wanted to talk to me about somebody’s arm.
morrow_npc: I look after people who are turning Hollow. There’s a stretch of about nine weeks before they’re quite gone, and I try to keep them comfortable through it. In return, I learn what I can.
* “What are you trying to learn?” :: truth 3 -> morrow_learn
* “Can they be cured?” :: mercy 3 -> morrow_cure
* “Who gave you the right to do that?” :: order -3 ; mercy 1 -> morrow_right
== morrow_right
morrow_npc: Nobody did. I kept waiting for someone with the right to come along and do something, and eventually I noticed that I was the only one in the room.
-> morrow_learn
== morrow_cure
morrow_npc: I’ve had one so far. She was gone for eleven days, and then she sat up and asked me for soup. I’ve been trying to find out why ever since, and I have used up a great many other people in the process.
-> morrow_learn
== morrow_learn
morrow_npc: I don’t believe it’s a disease. I think it’s a wish that has outlived the person who was making it. That mark of yours is packed with wishes, and I suspect that it leaks.
ithe: He is correct, I’m sorry to say. It does leak.
kharuun: Do not apologise to doctors. It only encourages them.
morrow_npc: I would dearly love to study it for a week, but it appears to be attached to you, and you seem to be using the arm. Failing that, I could use someone to hold a lamp tonight without shouting. I’m going to try again.
[if in.sera&flag.seraBrother] sera: Ask him about Teo. Teo Quill. He’s supposed to be in the good room.
@next ward 1
@flag met_isolde
@toast You can listen at the cellar grate by the ward before deciding.
-> end

== ward_window
@flag wardWindow
Warm air comes up through the bars. There are rows of cots down there, and somebody is singing the same four notes over and over, teaching them to somebody else.
A pale woman looks up at the grate. Her eyes glow like a Hollow’s, except that a Hollow has never looked this annoyed with you.
isolde: If you’ve come to be horrified, there’s a queue. If you’ve come to help, I’m Isolde. I’m the one who came back.
isolde: There are forty-three of us down here, and nineteen still know their own names. The doctor writes everything down, and he never raises his voice. I think I’d find it easier if he did.
* “Do you want to get out of there?” :: mercy 3 ; bond isolde 6 -> window_out
* “Is he right, though? Does any of it help?” :: truth 5 ; bond isolde 8 -> window_right
* “What did you bring back with you?” :: ambition 3 ; bond isolde 2 -> window_back
[if flag.seraBrother] * “Is there a Teo Quill down there?” :: truth 3 ; mercy 2 -> window_teo
== window_out
isolde: What I want is to be invited upstairs and given a chair at a table. But I’d settle for out.
-> window_end
== window_right
isolde: He bought four people an extra month, and it cost him six others to work out how. He’ll happily show you the figures. They do add up. That’s exactly what frightens me about them.
-> window_end
== window_back
isolde: Something dark that listens to me. It mostly does what I ask, as long as I say please. You’ve got six of your own, and I’ve been listening to you, and you never say please.
-> window_end
== window_teo
@flag teoKnown
isolde: Yes, Teo’s here. He’s in the third row. He stopped talking in November. Before that, all he talked about was his sister, who could apparently steal the hat off a bishop.
isolde: He’s one of the ones we sing to. I don’t know if he can hear it. If you know her, please don’t let anyone tell her he was resting.
-> window_end
== window_end
isolde: Whatever you’re planning to do, please do it tonight. And don’t let him be the one who writes down what it was.
-> end

== morrow_decide
morrow_npc: You’ve been thinking it over. I can always tell, because people stop looking at the cots. What have you decided?
[if flag.teoKnown&in.sera] sera: You charged me ten crowns a week for him. You’ve been charging me since *November*.
[if flag.teoKnown&in.sera] morrow_npc: The money bought bandages. I didn’t tell you, because I didn’t think it would help you to know. I still don’t.
* “Open the doors, all of them. These people are going home.” :: mercy 7 ; order -5 ; flag ward freed -> ward_free
* “Carry on, doctor. If it works, it’ll be worth it.” :: order 4 ; mercy -5 ; ambition 3 ; flag ward kept -> ward_keep
* “You can carry on, but you’ll do it my way. We ask them first, we feed them, and we put their names on the door.” :: order 7 ; ambition 6 ; mercy 3 ; flag ward ruled -> ward_rule
* “I’m going to give them peace, all of them. Then I’m going to burn the building.” :: mercy -3 ; order 3 ; voice dray 4 ; flag ward burned -> ward_burn
* “I’m going to tell the whole town what’s in this cellar.” :: truth 9 ; order -2 ; flag ward told -> ward_tell
* “Try it on me. If the mark leaks, maybe it can take some of it back.” :: mercy 6 ; ambition -4 ; truth 4 ; flag ward drew -> ward_draw
* “I need more time.” -> end

== ward_free
morrow_npc: Nineteen of them will find their own front doors. The other twenty-four will find somebody else’s, and they’ll be hungry when they do. You do understand that?
oressa: He isn’t wrong about that. Open the doors anyway, and then walk home with every one of them.
morrow_npc: Then I’m sorry, but no. There are eleven years of work in that ledger, and I won’t have it undone by somebody being kind.
-> morrow_fight
== ward_burn
morrow_npc: And you would call that mercy?
dray: I would.
morrow_npc: Then I have to stop you. Do you know, I’m almost relieved? It’s so rarely this clear what I ought to do.
-> morrow_fight
== morrow_fight
@flag morrowFight
@next ward 2
@boss morrow 22 344 14
-> end

== morrow_dead
@unflag morrowFight
@flag morrowGone
The doctor sits down against his own wall, takes out a pencil, and writes down the time. He dies before he can add the date.
@gear ledger
? flag.ward=burned -> ward_ash
You take the keys down to the cellar, and it’s nearly dawn before you finish. Some of them come up the steps holding hands. Nobody told them to do that.
[if in.brannoc] brannoc: Mind the step, love. That’s it, I’ve got you. Mind the step, now.
isolde: Nineteen of them made it home. I went to see the families of the other twenty-four myself. I kept expecting somebody to hit me, and nobody did, and I think that was worse.
isolde: I’d like to come with you, if you’ll have me. It isn’t gratitude. You’re the only person I’ve met who’s stranger than I am, and I’m tired of being the interesting one.
-> isolde_ask
== ward_ash
@burn marrowgate
You sit with them and sing the four notes until every one of them is asleep. Then you do what you said you’d do.
It’s a very bright fire. They tell you afterwards that you could see it all the way from Hollowmere.
dray: That was forty-two people, and none of them felt it. I’ve done a lot worse for a lot less.
oressa: Please don’t talk to me tonight.
Somebody is standing in the smoke where the cellar door used to be. The flames are bending out of her way.
isolde: You missed one. I came out here to thank you, and then I was going to kill you, and now I can’t seem to do either.
* “Then come with me until you’ve decided.” :: truth 3 ; bond isolde -10 ; flag isolde grudge ; recruit isolde -> ward_fin
* “Say whatever it was you came out here to say.” :: truth 4 ; bond isolde -4 -> isolde_say
* “You should have been asleep with the rest.” :: mercy -7 ; flag isolde refused -> isolde_gone
== isolde_say
isolde: I was going to tell you their names. I was going to say all forty-two of them and make you stand there and listen.
It takes a long time. You stand there and listen.
isolde: You stayed for the whole list. I didn’t think you would. All right, then. I suppose I’m coming with you.
@flag isolde grudge
@recruit isolde
-> ward_fin
== isolde_gone
She nods, as if you’ve just confirmed something for her. The smoke closes over her, and when it clears there’s nobody there, and it’s suddenly very cold.
-> ward_fin

== ward_keep
morrow_npc: Thank you. I don’t think anybody has ever said that to me. I’d stopped expecting it.
You hold the lamp, and you don’t shout. At four in the morning a man called Corin opens his eyes and asks what day it is. At five o’clock two other people stop breathing.
morrow_npc: Two for one, and last month it was three. We’re getting closer.
kharuun: Everyone who ever built anything has done that sum. Most of them just didn’t admit it.
[if in.sera] sera: I think I’m going to be sick. No, don’t. Don’t touch me.
[if in.sera] @bond sera -12
[if in.brannoc] @bond brannoc -12
@gear ledger
isolde: I watched you hold that lamp the whole night. You’ve got very steady hands.
isolde: He says he’s learned all he can from me, so he’s letting me go. I’ll walk with you for as long as I can stand it. I want to see what you turn into, and I think somebody should be taking notes.
@bond isolde -6
-> isolde_ask

== ward_rule
morrow_npc: Let me see if I follow. You’re proposing to run it yourself?
you: Somebody has to be answerable for what happens down here, and so far you’ve only been answerable to a book.
morrow_npc: That may be the most sensible unkind thing that anyone has ever said to me. Very well. I’ll order some chairs.
kharuun: Your first building. I remember mine. It was also full of people who would rather have been somewhere else.
@gold 150
@gilt 10 First holding
isolde: You asked everyone for their names, and you wrote them on the door yourself, and you even spelled Ysmay correctly. I can’t work out if you’re a good person or just a thorough one.
-> isolde_ask

== ward_tell
You climb up beside the statue in the square and tell them everything. You tell them about the cots, and the figures that add up, and the third floor that doesn’t exist.
ithe: Say the numbers again, a little louder. People always miss the numbers.
The crowd is very quiet, and then it isn’t. By midnight the ward is open and the doctor is in a cell for his own protection. By morning, three families have carried their dead back and asked whether he’d please try again.
morrow_npc: You told them the truth. I hope you’ll stay for a while, and see what they do with it.
@flag morrowGone
@gear ledger
isolde: Everybody in that square was staring at me, and for once I didn’t mind. You’d told them my name before you told them what I was.
@bond isolde 8
-> isolde_ask

== ward_draw
morrow_npc: You do realise that it could empty you completely?
sill: You could also just not do this. I only mention it because nobody else is going to.
oressa: Hush, Sill. Let them.
You sit down between two of the cots and let the Mantle open. It doesn’t hurt. It’s just wanting, forty-three people’s worth, for somebody’s mother, and somebody’s bread, and one particular Tuesday.
@sfx choir
@shake
When you can see again, seven of them are sitting up. You try to remember what turnips taste like, and you can’t.
@flag lostTurnips
@voice oressa 6
@stat 2
morrow_npc: Seven of them, in a single night. I’ve been at this for eleven years, and I managed one.
He closes the ledger and hands it to you, and then he doesn’t seem to know what to do with his hands.
@gear ledger
isolde: You took all of that out of them and put it into yourself. Have you any idea how stupid that was? I’m coming with you. Somebody needs to keep checking that you’re still in there.
@bond isolde 14
-> isolde_ask

== isolde_ask
* “I’d be glad to have you.” :: bond isolde 6 ; flag isolde came ; recruit isolde -> ward_fin
* “They need you here more than I do. Stay and look after them.” :: order 2 ; flag isolde stayed ; flag isoldeWaits -> ward_stay
== ward_stay
isolde: Somebody ought to, I suppose. If you change your mind, I’ll be by the ward door, frightening the visitors.
-> ward_fin
== ward_fin
? flag.sera=asked -> ward_sera
? flag.sera=jailed -> ward_sera
-> ward_fin2
== ward_sera
sera: So you did ask about the good room. I heard about it from my hiding place. I think the whole town heard about it.
[if flag.sera=jailed] sera: Halloran let me out. She said you’d probably want to apologise, and then she laughed for quite a long time.
[if flag.teoKnown] sera: Isolde told me about Teo. He’s been gone since November, and I’ve been leaving oranges for him every week.
* “Come with us.” :: mercy 2 ; bond sera 4 ; recruit sera -> ward_fin2
* “I’m so sorry about your brother.” :: mercy 4 ; truth 2 ; bond sera 10 ; recruit sera -> ward_fin2
* “I’d say that makes us even.” :: mercy -4 ; flag sera even -> ward_fin2
== ward_fin2
@finish ward
@start keep
aldric: Is that him? Has he come back?
It isn’t one of your six, and it isn’t coming from your arm. It’s coming from somewhere far to the east, underground, through a great deal of stone.
oressa: Oh, Aldric. You poor man. Are you still down there?
-> pas_keep

== isolde_waits
isolde_npc: I’m still here frightening the visitors, and I’m getting rather good at it. Did you want me along after all?
* “Yes, I do.” :: recruit isolde ; unflag isoldeWaits ; bond isolde 4 -> end
* “Not today.” -> end

== keep_start
halloran: So you’re the one behind that business at the ward. I should either thank you or hang you, but I haven’t got the staff for it, so you may as well sit down.
halloran: Let me tell you about the Sunken Keep. Thirty years ago the last bearer went in there with one knight, a man called Aldric, and then the ground swallowed it. Every spring the High Marshal sends people down there to dig, and none of them come back up.
[if flag.levy=gave] halloran: There was a boy with the last lot. His name was Marsh, I think. He had lovely manners.
[if flag.levy=walked] halloran: The last lot came from down your way, as it happens. There were five of them, from Hollowmere.
ithe: The last bearer did have a name. I notice that she has avoided saying it. I notice that all of you have, too.
* “Who was the last bearer?” :: truth 4 -> keep_who
* “What does the Marshal want down there?” :: truth 2 ; order 1 -> keep_thorne
* “Just tell me how to get in.” :: truth -1 ; ambition 2 -> keep_door
== keep_who
halloran: I was nine years old. He came in through this gate on foot, and he stopped to fix the buckle on my shoe. That’s all I know, and professional interrogators have tried very hard to get more.
-> keep_door
== keep_thorne
halloran: Cassivar Thorne was the bearer’s best friend, back before he was Marshal of anything. I think he’s hoping there’s something down there that says it wasn’t his fault, and I think a lot of people have died looking for it.
-> keep_door
== keep_door
halloran: Take the east road, past Rook’s Rest. The door was tied shut with a red thread that nobody could cut, and last night it untied itself, at about the same time you walked through my gate.
halloran: Aldric was the best swordsman in the Vale, back when he was alive and sane. You’ll need to be a good deal stronger than you are now, so go and find some work first. This town has plenty.
@next keep 1
-> end

== aldric_end
The old knight is on his knees, and his face has come back to him. He looks at the mark on your arm, and then he makes himself look at you.
aldric: You’re not him, are you? No. I do beg your pardon. I think I’ve been unwell for quite some time.
aldric: He told me to guard this place against anybody who wanted the Mantle, and I have. Then he took it off his arm, the way you’d take off a ring, and he said he was going for a walk, and that I shouldn’t wait up.
oressa: He was so tired, Aldric. All of us could hear it. I was the one who told him he ought to rest.
* “You can stand down now, sir. You did your duty.” :: mercy 6 ; order 2 ; flag aldric relieved -> ald_a
* “Do you know where he went?” :: truth 6 ; voice ithe 4 -> ald_b
* “You killed every digger they ever sent down here.” :: truth 5 ; mercy 1 ; order 3 ; flag aldric told -> ald_c
* “Then kneel properly. You have a new bearer.” :: ambition 9 ; order 3 ; mercy -3 ; voice kharuun 5 ; flag aldric sworn -> ald_d
* Lie to him. “He sent me. He wanted me to thank you.” :: truth -7 ; mercy 5 ; voice maelis 5 ; flag aldric lied -> ald_e
* Say nothing, and end it. :: mercy -2 ; order 1 ; voice dray 3 ; flag aldric ended -> ald_f
== ald_a
aldric: Did I? Oh, that’s good to hear. I was starting to worry that nobody would ever come and tell me.
-> ald_g
== ald_b
aldric: Up the stairs and out, to a field that was full of shields. He was carrying something in his helmet, and he was being so careful with it.
ithe: That would be page two hundred and six. I would like you to remember, later on, that I tried to tell you.
@flag clueHelmet
-> ald_g
== ald_c
aldric: Yes, I believe I did. They all had lanterns. Every time I saw a light on the stairs, I thought it was him coming back.
aldric: Would you write that down for me somewhere? Write all of it. I wouldn’t want anyone to make me into a song.
-> ald_g
== ald_d
It takes him a very long time. It’s dreadful to watch, and his form is perfect.
kharuun: *That* is loyalty. It has lasted longer than the man it belonged to. Remember how it is made.
-> ald_g
== ald_e
You can see thirty years lift off his shoulders.
aldric: That sounds just like him. He thanked everybody, for everything. It used to drive me up the wall.
maelis: That was the kindest thing you’ll do all year. If Ithe tells you otherwise, don’t listen.
-> ald_g
== ald_f
He sees it coming. He lifts his chin for you, so that it’ll be easier.
-> ald_g
== ald_g
Then there’s nobody inside the armour any more. Somebody has kept it beautifully polished.
@next keep 2
[if flag.levy=gave|flag.levy=walked] In the last cell you find five people, filthy and half starved but alive. They’d had the good sense to put their lanterns out. One of them is Pell.
[if flag.levy=gave|flag.levy=walked] @flag pellFound
[if flag.pellFound] @unflag pellGone
[if flag.levy=gave] pell: I had a feeling it’d be you who came. I haven’t decided yet if I’m pleased about it.
[if flag.levy=walked] pell: You took your time. Was it a nice supper?
@codex aldric
-> end

== corvane_gate
@flag corvaneMet2
@unflag corvaneWait
Forty Concord soldiers are drawn up outside the Keep in very neat rows. The captain standing in front of them doesn’t look as if she’s slept.
corvane: Bearer. I have orders from the High Marshal to put the Mantle on a cart and bring it to him. He says that the rest of you may come with it or not, as you prefer.
[if flag.levy=lied] corvane: I did check on that writ, by the way. It exists now. The handwriting is beautiful, which is how I knew.
[if flag.levy=fought] corvane: You could have killed three of my soldiers in Hollowmere, and you chose not to. I put that in a separate report.
[if flag.levy=paid] corvane: You paid that levy in very small coins. I counted them twice, and I kept one. I’m still not sure why.
[if flag.levy=commanded] corvane: Harl still tells people about the day he knelt to you. I have had to move him to a different tent.
[if flag.levy=offered] corvane: You never did report to the muster. I’ve marked you down as late every week since.
[if flag.levy=gave] corvane: You handed me that boy as if he were loose change, and I took him. I’ve spent some time wondering which of us that says more about.
[if flag.levy=walked] corvane: You went in to supper that day. I could see you through the window. I’ve wondered since then what you were having.
corvane: I have signed one hundred and twelve levies. This morning, while you were down there, I went into that hole myself and counted the boots. I would very much like somebody to tell me what I’ve been doing.
* Fight her, just the two of you, in front of everybody. :: order 2 ; ambition 3 ; mercy -1 -> corv_fight
* “You’ve been feeding people to a grave. You can stop now.” :: truth 7 ; mercy 3 ; bond corvane 12 ; flag corvane turned -> corv_turn
* “Come and work for me. I’ll give you orders that are worth signing.” :: ambition 7 ; order 6 ; bond corvane 14 ; flag corvane sworn -> corv_sworn
* “Then take me to Thorne. I’ve got some questions for him.” :: truth 3 ; order 3 ; ambition -2 ; flag corvane escort -> corv_escort
* “The Mantle’s still down there, on Aldric. You’d better go and get it.” (You’re holding your arm behind your back.) :: truth -9 ; voice maelis 5 ; flag corvane fooled -> corv_fool
* [if v.sill>=8] “You could just go home, you know. You’re allowed to.” :: order -6 ; mercy 3 ; ambition -3 ; flag corvane left -> corv_left

== corv_fight
corvane: Good. I was rather hoping you would say that. Harl, if I lose, you’re all to go home. That’s an order, so please write it down.
@flag corvaneFight
@boss corvane 236 552 46
-> end
== corvane_beaten
@unflag corvaneFight
She’s down on one knee with your weapon at her collar, and she looks genuinely interested.
corvane: I left myself open on the left. I’ve been telling recruits not to do that for nine years.
* Offer her your hand. :: mercy 6 ; bond corvane 16 ; flag corvane turned -> corv_hand
* “Swear yourself to me.” :: ambition 6 ; order 5 ; bond corvane 10 ; flag corvane sworn -> corv_sworn
* “Go back and tell Thorne that I’m coming.” :: ambition 4 ; order -1 ; flag corvane messenger -> corv_msg
* Take her sword and her cloak, and send her home on foot. :: mercy -5 ; ambition 4 ; flag corvane shamed ; gold 400 -> corv_shame
* Kill her. :: mercy -9 ; order -2 ; voice dray 7 ; flag corvane dead -> corv_dead
== corv_hand
corvane: You do realise that they’ll hang me for taking this?
She takes it anyway.
@recruit corvane
-> act_end
== corv_turn
She unhooks the captain’s chain from her shoulders and drops it in the grass, where all forty of them can see it.
corvane: One hundred and twelve villages. I mean to visit every one of them, and I believe you’re going the same way. I’ll carry my own bag.
@recruit corvane
-> act_end
== corv_sworn
corvane: You should be careful about saying that to someone who’s been waiting her whole career to hear it. Very well. What are my orders?
kharuun: This is how every empire starts, you know. You find one good officer, and the rest is only supply wagons.
@recruit corvane
-> act_end
== corv_escort
corvane: Nobody has ever *asked* to see him before. He’s going to be insufferable about it. We’ll leave the cart, then. Come to Ironhold when you’re ready, and give them my name.
-> act_end
== corv_fool
corvane: It’s still down there?
you: It’s on Aldric. You can’t miss it.
maelis: Don’t smile. Whatever you do, don’t smile. Oh, that was *beautiful*.
Forty soldiers go down into the Keep with ropes and lanterns. You’re three hills away before any of them thinks to ask why you were standing like that.
-> act_end
== corv_left
She looks at the road for a long time, as if it’s a word she used to know how to spell.
corvane: Harl, the company is yours. I’m going to go for a walk. I haven’t been for a walk in nine years.
sill: Good for her. It’s always right there, and hardly anybody ever thinks of it.
-> act_end
== corv_msg
corvane: I’ll tell him in exactly those words. He likes to have the exact words.
-> act_end
== corv_shame
You’d been expecting the soldiers to laugh, but none of them do.
-> act_end
== corv_dead
She has time to say one word. It’s the name of a village.
Behind you, forty people lay their weapons down on the grass, slowly, the way you’d move around a dangerous dog.
[if in.brannoc] brannoc: She’d already given up, {name}. She’d *stopped*.
[if in.brannoc] @bond brannoc -18
[if in.isolde] @bond isolde -10
[if in.sera] @bond sera -8
-> act_end

== act_end
@finish keep
@act End of Act One | The threads you have pulled
[if flag.foundHow=covered] You covered a dead man with your own coat, and you left with what he’d been keeping under his hand.
[if flag.foundHow=robbed] You took a dead man’s purse, and then the thing under his hand took you.
[if flag.foundHow=sat] You sat with a dead man for a while, and you left with something of his.
[if flag.foundHow=refused] You turned the Mantle down, and it came with you anyway.
[if flag.levy=paid] Hollowmere has paid its levy, and it’s safe until spring.
[if flag.levy=fought] Hollowmere has about a month before somebody reads that report properly.
[if flag.levy=lied] There’s an office in Ironhold that now has a very good forged writ, and a description of you.
[if flag.levy=offered] Four people in Hollowmere are officially sick. They’ve never felt better.
[if flag.levy=commanded] A soldier named Harl keeps telling people that he knelt to you, and they keep asking him what it was like.
[if flag.levy=gave] Pell is home again. He doesn’t come round for supper any more.
[if flag.levy=walked] Five people walked home to Hollowmere on their own. They remember who stayed in to eat.
[if flag.ward=freed] Nineteen people in Marrowgate woke up in their own beds this morning.
[if flag.ward=burned] There’s a black square in the middle of Marrowgate, and nobody will build on it.
[if flag.ward=kept] The doctor is still working, and his figures still add up.
[if flag.ward=ruled] There’s a house in Marrowgate with your name on the lease, and forty-three other names on the door.
[if flag.ward=told] Marrowgate knows what was in the cellar, and nobody there is sleeping very well.
[if flag.ward=drew] Seven people are alive who shouldn’t be, and there’s a taste you can’t remember.
[if flag.corvane=dead] Forty soldiers watched how you ended it. By now they’ve told everybody they drink with.
[if flag.clueHelmet] The last bearer carried something out to a field of shields in his helmet, and he was very careful with it.
[if voice.oressa] oressa: You will keep standing in doorways and daring people to come through them. I ought to tell you to stop, but I’m far too proud of you.
[if voice.kharuun] kharuun: They are saying your name in three different towns. It is a small start, but every empire has one.
[if voice.sill] sill: There’s a road going north, and one going east, and one that isn’t on any map. Let’s take whichever has the best view.
[if voice.maelis] maelis: Half of them think you’re a saint, and the other half think you owe them money. Darling, you’re a natural.
[if voice.dray] dray: You’ve stopped flinching when you hit people. I wasn’t going to mention it, but I noticed.
[if voice.ithe] ithe: You always ask one more question than people would like. I did the same, and they killed me for it, but it was an excellent question.
To the north, the Loom leans against the sky as if it hasn’t made up its mind about falling. For a moment you hear a seventh voice, underneath the other six. It sounds like you would, if you were very old.
first: Oh, good. This time it’s a nobody.
And in Ironhold, a man who used to have a best friend reads a report twice, folds it up, and sends for his horse.
@start roads
@gilt 30 Act One complete
@save
-> pas_act2

== tip_awaken
ithe: You have reached level twenty-five. There is a sort of doorway in people at about that point, and most of them walk past it without noticing. You are standing in yours.
kharuun: Open the menu and find Awakening. Choose what you are going to become, before somebody else chooses it for you.
-> end
`;
