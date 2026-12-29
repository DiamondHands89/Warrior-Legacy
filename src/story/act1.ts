/** Prologue and Act One. Format: docs/STORY_FORMAT.md */
export const ACT1 = `
== intro
Thirty years ago the last bearer of the Mantle died, or left, or was put down like a dog. It depends who is buying.
The clans fought over who should be next until there was not enough left of anyone to be it.
What remained got up again. Empty men, still hungry for whatever they had wanted. People call them the Hollow.
You were found as a baby in a field of broken shields, in a helmet. That is the whole of your legend.
@act Prologue | Nobody
@start scrap
-> end

== maeve_start
maeve: There you are, {name}. The reeve’s been round. Levy’s forty-one crowns short and the Concord collects today.
maeve: Coin, or five pairs of hands. They took the Aldous boys last spring. We had one letter.
* I’ll find the forty-one crowns. :: mercy 3 ; bond maeve 2 -> maeve_plan
* Then let them come. We could refuse. :: order -3 ; ambition 2 -> maeve_refuse
* That’s the reeve’s problem, isn’t it? :: order -2 ; mercy -2 -> maeve_problem
* What happens to the hands they take? :: truth 3 -> maeve_ask

== maeve_refuse
maeve: The next village over refused. There isn’t a next village over.
-> maeve_plan
== maeve_problem
maeve: It is. And he’ll solve it by looking down a list of who’s got no family to complain. How long do you think that list is, love?
-> maeve_plan
== maeve_ask
maeve: Spears in the front line, if they’re lucky. The Marshal’s been digging, up north. Diggers don’t write home either.
-> maeve_plan

== maeve_plan
maeve: There’s still iron at the Broken Shields. Out past the west pasture. Garrick pays by weight and doesn’t ask whose it was.
maeve: Be back by supper. It’s only turnips, but they’re expecting you.
@next scrap 1
@flag begun
-> end

== pell_start
pell: Morning, foundling. Maeve’s after you. I’d come and dig too, but I turned nineteen on Tuesday, and the reeve says I’m to stand where people can see me.
pell: That’s fine, isn’t it? That’s probably fine.
-> end

== pell_mantle
pell: What’s that on your— no. Never mind. It moved.
pell: Can I touch it?
@flag pellSaw
* Better not. It bites. :: mercy 2 -> pell_m1
* Go on, then. :: order -2 ; mercy -1 -> pell_m2
* It’s a dead man’s cloak, and it talks to me. :: truth 4 -> pell_m3
== pell_m1
pell: Course it does. Everything good does.
-> end
== pell_m2
sill: Oh, let him. What’s the harm?
ithe: The harm is written down on page ninety.
He puts one finger on the hem. For a moment he looks like someone who has remembered a very long life. Then he laughs, and is sick on his boots.
pell: Brilliant.
-> end
== pell_m3
pell: Does it say anything about me?
maelis: Tell him it does. It costs nothing.
pell: …I’m going to stand over there for a bit.
-> end

== dig_two
Under the rust there is a hand. It is still holding the shield up.
Behind it, where a person would have been standing, the ground gives back a hollow note.
* Pry the shield loose. It’s iron. :: ambition 2 ; mercy -2 ; gold 30 -> end
* Leave the hand its shield. :: mercy 3 -> end
* Say something over it. You don’t know any prayers. Say hello. :: mercy 2 ; truth 2 -> end

== collapse
@sfx boom
@shake
The third blow goes through. So do you.
@next scrap 3
@enter forgotten
-> end

== mantle_find
At the end of the hall, a man sits against the wall with his knees drawn up, the way you would sit to wait for somebody.
He has been dead so long that he has become tidy. Around his shoulders is a red cloak without a speck of dust on it.
It is breathing.
* Close his eyes, and cover him with your own coat first. :: mercy 6 ; flag foundHow covered -> mantle_two
* Search him. The dead don’t pay levies. :: ambition 3 ; mercy -3 ; gold 45 ; flag foundHow robbed -> mantle_coin
* Sit down beside him for a minute. :: truth 4 ; ambition -2 ; flag foundHow sat -> mantle_sat
* Leave it alone. Nothing red and breathing was ever free. :: ambition -5 ; order -2 ; flag foundHow refused -> mantle_refuse

== mantle_coin
A purse. Forty-five crowns, more than the levy. Whoever he was, he died with a village’s ransom in his pocket and did not spend it.
The cloak has moved. It is in your hands now. You are fairly sure you were holding the purse.
-> mantle_on
== mantle_sat
It is quiet down here. You tell him about the turnips.
When you get up, your shoulders are warm.
-> mantle_on
== mantle_two
Your coat covers most of him. It seems a fair trade, though you had not meant it as a trade.
-> mantle_on
== mantle_refuse
You turn round and walk away. Good. That is what a sensible person would do.
Ten steps later you notice that you are warm, and that it is heavy, and that you did not feel it land.
-> mantle_on

== mantle_on
@mantle
@codex mantle
oressa: Oh, no. It’s only a child.
kharuun: It is a pair of shoulders. We have had worse. We have had yours.
ithe: Date unknown. Finder unknown. It says here, “dug through the ceiling.”
dray: Hungry, though. Feel that? That’s real, that is.
maelis: Don’t crowd. You’ll frighten them. Hello, dear. We used to be people. It’s nothing to worry about.
sill: You can take it off, you know. Everyone thinks so, at first. It’s a nice thing to think.
ithe: To be exact: it gives you nothing. It only makes room. And it will want something to put there.
oressa: So. Better it’s asked now than later. What do you hunger for, {name}?
* That nobody gets taken from my village again. :: mercy 6 ; order 3 ; voice oressa 14 ; flag hunger safe -> mantle_go
* To be somebody. Just once, to be somebody. :: ambition 8 ; voice kharuun 14 ; flag hunger name -> mantle_go
* To see what’s past the hill, and owe nobody for it. :: order -6 ; ambition -3 ; voice sill 14 ; flag hunger road -> mantle_go
* The truth. Who left me in that field? :: truth 8 ; voice ithe 14 ; flag hunger truth -> mantle_go
* For the people who did this to pay for it. :: mercy -6 ; order -2 ; voice dray 14 ; flag hunger blood -> mantle_go
* Nothing. I’m fine. Go away. :: truth -7 ; voice maelis 14 ; flag hunger lie -> mantle_lie

== mantle_lie
maelis: Oh, I like this one.
-> mantle_go
== mantle_go
Somewhere ahead, something large has heard its name being talked about, and stands up.
@surge
@toast Your Surge gauge is full. Press V, or the flame button, to let it out.
? flag.wardenDead -> mantle_late
@next scrap 4
-> end
== mantle_late
@next scrap 5
-> end

== levy
corvane_npc: Reeve Dobbin. The figure was three hundred and ten. This is two hundred and sixty-nine. I did not come to discuss turnips.
dobbin: Captain, if we could only have until the harvest…
corvane_npc: Then five. You, there. You look nineteen.
pell: I’m… small for it, sir. Ma’am. Captain.
[if v.oressa>=1] oressa: Nine days I held a gate. I’d hold this one. Say the word.
[if v.kharuun>=1] kharuun: She is competent. Do not kill competent people. Hire them.
[if v.dray>=1] dray: Three of them. Soft bit’s under the arm.
Captain Hest looks past the boy, and sees you, and what you are wearing. She stops writing.
* [if gold>=41] Pay the forty-one crowns. :: gold -41 ; mercy 6 ; order 3 ; flag levy paid -> levy_paid
* “You won’t be taking anyone.” Draw. :: mercy 2 ; order -7 ; ambition 3 ; flag levy fought -> levy_fight
* “This village is exempt. The writ came last week.” (It did not.) :: truth -8 ; mercy 3 ; voice maelis 5 ; flag levy lied -> levy_lie
* “Take me. Leave them.” :: mercy 6 ; ambition -5 ; truth 3 ; flag levy offered -> levy_offer
* “Do you know what this is on my back? Then kneel.” :: ambition 9 ; order 4 ; mercy -2 ; voice kharuun 5 ; flag levy commanded -> levy_command
* “Take the boy. Strong back. Leave the rest be.” :: mercy -8 ; order 4 ; flag levy gave ; flag pellGone -> levy_gave
* Say nothing. Go in and have supper. :: mercy -4 ; ambition -5 ; order -3 ; flag levy walked ; flag pellGone -> levy_walk

== levy_paid
You count it out on the well-stone, every crown of it. It is the most money you have ever held, and you held it for about an hour.
corvane_npc: Three hundred and ten. Correct. Reeve, your village is square with the Concord until spring.
corvane_npc: And you. Do you know what that is you’re wearing?
* “A cloak.” :: truth -3 -> levy_warn
* “It says it used to be people.” :: truth 4 -> levy_warn
== levy_warn
corvane_npc: There’s a standing order about a red mantle. I have not seen one today, because if I had, I would have to do something about it.
corvane_npc: I’d take it off before the next captain. They aren’t all as tired as I am.
-> levy_done

== levy_fight
corvane_npc: Oh, for pity’s sake. Fine. Don’t kill them, any of you. That includes you, in the cloak.
@next levy 1
@wave levyfight concord,concord_archer,concord 3 672 4
@toast Swipe or flick the mouse sideways to pass your lock from one foe to the next.
-> end
== levy_won
corvane_npc: Enough. Up, the lot of you. Up.
corvane_npc: I count a village that is empty, a reeve who is not at home, and three men who fell off their horses. That is what I shall write.
corvane_npc: It will hold a month. Then somebody will read it who has met me. Use the month.
dray: You could have finished them. You know that. You had time.
[if v.oressa>=1] oressa: They went home. All three. That’s the part you keep.
-> levy_done

== levy_lie
corvane_npc: Is that so. By whose hand?
maelis: Marshal’s Office of Revenue. They change the clerk every quarter, no one can check.
you: The Marshal’s Office of Revenue. New clerk. Awful handwriting.
corvane_npc: …It is awful. They all are.
She looks at you for exactly as long as it takes to decide not to know something.
corvane_npc: I will confirm it. That takes five weeks. I am a patient woman, but I do always finish my paperwork.
-> levy_done

== levy_offer
corvane_npc: One volunteer. For five pressed.
corvane_npc: I have been doing this for nine years, and that has never once been offered. Do you know what to do with a sword?
you: No.
corvane_npc: Then you’re no use to me yet. Report to the muster at Marrowgate when you do. I’ll carry the other four as sick.
oressa: That was well done. It was also very stupid. I only ever knew how to do both at once.
-> levy_done

== levy_command
It is very quiet. One of the soldiers has actually bent a knee, and looks as if he would like to blame it on gravel.
corvane_npc: Get up, Harl.
kharuun: There. Did you feel that? That is what the shoulders are for.
corvane_npc: I’ve met two people who spoke like that. One’s a Marshal. The other is under a keep. I will leave your levy unpaid, because I would like to be a long way from here when you find out what it costs.
-> levy_done

== levy_gave
Nobody says anything. Pell looks at you, then at his hands, as though somebody had told him they were worth something.
pell: It’s all right. I was probably going to go anyway. I was thinking of it.
corvane_npc: One. For five. I’ll take it. I’ve no stomach left for this today.
ithe: Pell Marsh, nineteen, carter’s son. I only write it down. Somebody should.
[if v.dray>=1] dray: See? Easy.
-> levy_done

== levy_walk
You shut the door. The turnips are good. Through the wall you can hear names being read, and a chair falling over, and then horses.
sill: You didn’t start the war, you know. You’re allowed to eat.
oressa: Five. It was five.
-> levy_done

== levy_done
@next levy 2
@sfx door
-> end

== maeve_night
[if flag.levy=paid] maeve: Forty-one crowns. I’ve never seen you put forty-one of anything on a table. Where did you… no. Sit.
[if flag.levy=fought] maeve: I raised you better than to hit soldiers. I raised you to hit them where it doesn’t show.
[if flag.levy=lied] maeve: Awful handwriting. Honestly. I nearly choked.
[if flag.levy=offered] maeve: You’d have gone. Just like that. You’d have gone and I’d have had the one letter.
[if flag.levy=commanded] maeve: “Kneel,” is it. Your chin still has turnip on it.
[if flag.levy=gave] maeve: I’m not going to say anything about Pell. I’m going to stand here not saying it until you’ve heard it.
[if flag.levy=walked] maeve: They took Pell and the Hask girls and old Tam’s two. You were eating.
maeve: Now. That thing on your back. My mother told me about one like it.
maeve: She said: the man who wore it could hear what everyone wanted. She said it like it was the saddest thing in the world.
* Tell her about the voices. :: truth 5 ; bond maeve 4 -> maeve_n1
* “It’s just a cloak, Maeve.” :: truth -4 -> maeve_n2
* “Where did you find me? Really?” :: truth 3 ; voice ithe 3 -> maeve_n3
== maeve_n1
maeve: Six of them. Well. Do they eat?
oressa: Tell her thank you. It’s been a while since anybody asked.
-> maeve_n4
== maeve_n2
maeve: It’s just a cloak, and it’s just warmed itself by my fire. All right, love.
-> maeve_n4
== maeve_n3
maeve: In a helmet, in the shield field. I always told you that.
maeve: What I didn’t tell you is that you weren’t crying. You were sat up. You were listening to something.
ithe: …I would like to be excused from comment.
-> maeve_n4
== maeve_n4
maeve: There’s a doctor in Marrowgate that studies the Hollow. If anyone knows, it’s someone like that. Go in the morning.
The lamp goes sideways. Outside, every dog in Hollowmere stops barking at once.
@time 0.93
@finish levy
@start night
-> end

== night_start
@time 0.93
They come up through the south pasture, not fast. Some of them are wearing the same field you dug this morning.
? flag.mantle -> night_start2
-> night_fight
== night_start2
dray: Oh, look. Friends.
ithe: They are not here for the village. They can smell what they lost. It is on your shoulders.
oressa: Then stand where they can see you, and well away from the doors.
-> night_fight
== night_fight
@next night 1
@wave nightwave thrall,thrall,hound,thrall,hollow_archer 4 712 5
-> end
== night_two
[if flag.levy=paid|flag.levy=fought] Garrick and the reeve have come out with a door between them for a shield. Nobody asked them to.
[if flag.levy=gave] Doors stay shut. You can see faces at the edges of the curtains.
[if flag.levy=walked] Doors stay shut. You can see faces at the edges of the curtains.
More, from the mill road. One of them is wearing a crown made out of a barrel hoop.
@wave nightwave2 thrall,hollow_archer,thrall,hound,hound -18 676 6
-> end
== night_after
The last one sits down in the road like a man at the end of a shift. It says, quite clearly, “Is it done?” and then it isn’t anything.
* “It’s done. You can go.” :: mercy 5 ; truth 1 ; voice oressa 3 -> night_a1
* Take its head off, to be sure. :: mercy -4 ; order 2 ; voice dray 4 -> night_a2
* “What did you want?” :: truth 5 ; voice ithe 3 -> night_a3
* Step over it. There’s a village to check. :: order 4 -> night_a4
== night_a1
Its shoulders drop. You had not known until now that a thing like that could be relieved.
-> night_a4
== night_a2
dray: Good habit.
-> night_a4
== night_a3
It thinks about it. “Home by… harvest,” it says. Then the light in its chest goes out, politely, like someone leaving a room.
ithe: I have that one. I will look for the name.
-> night_a4
== night_a4
From the barn by the mill road comes a crash, and a deep voice swearing at a hinge.
@next night 3
-> end

== brannoc_found
A very large man is standing in the barn doorway with a hammer in one hand and most of the door in the other. There are three dead Hollow behind him. He looks mortified.
brannoc_npc: I was going to mend that. The door. I came in to sleep, and then there were… I’ll mend it.
brannoc_npc: Brannoc Vale. Late of the Fourth Hammers. Very late. If you’re Concord, I’d take it as a kindness if you’d let me finish the door first.
kharuun: A deserter. Useful. A man who has run once is always looking for a place to stop.
[if v.oressa>=5] oressa: He stood in that doorway so they could not get past him to the houses. He did not even know who lived here.
* “You held the barn. That’s all I need to know. Come with me.” :: mercy 5 ; bond brannoc 12 ; flag brannoc friend ; recruit brannoc -> bran_join
* “Why did you run?” :: truth 4 ; bond brannoc 6 -> bran_why
* “You’ll work off that door on the road. You answer to me now.” :: order 4 ; ambition 4 ; flag brannoc sworn ; recruit brannoc -> bran_sworn
* “The Concord pays for deserters.” :: mercy -7 ; order 6 ; flag brannoc sold ; gold 200 -> bran_sold
* “I didn’t see you. Go.” :: order -4 ; ambition -3 ; flag brannoc freed -> bran_free
== bran_why
brannoc_npc: Village called Tolley. They’d hidden their grain. We were told to burn it, grain and all, with the doors shut, so the next village would be honest.
brannoc_npc: I had the hammer. For the doors. You’d nail them, see. That was my part.
brannoc_npc: I nailed four. Then I put the hammer through the lieutenant’s foot and walked north until there weren’t any roads.
* “Four doors.” :: truth 3 ; bond brannoc 3 ; flag brannoc friend ; recruit brannoc -> bran_four
* “You did what you could.” :: mercy 4 ; truth -2 ; flag brannoc friend ; recruit brannoc -> bran_could
* “Then you owe four doors. Come and pay them.” :: order 4 ; mercy 2 ; bond brannoc 6 ; flag brannoc sworn ; recruit brannoc -> bran_owe
== bran_four
brannoc_npc: Aye. Four. You’re the first who didn’t round it down.
-> bran_end
== bran_could
brannoc_npc: No. But it’s kind of you to say it badly.
-> bran_end
== bran_owe
He thinks about that for some time. Then he nods, as though you had told him what a tool was for.
-> bran_end
== bran_join
brannoc_npc: Just like that? You should really check people’s references.
-> bran_end
== bran_sworn
brannoc_npc: Aye, all right. I’ve taken orders from worse. He had a moustache.
-> bran_end
== bran_sold
He does not fight. He puts the door down very gently and holds out his wrists.
brannoc_npc: There’ll be a patrol at first light. Tell them I came quiet. It goes easier on the village.
oressa: …
dray: Two hundred. Not bad for a talk.
ithe: Brannoc Vale. Two hundred. I have put them next to each other on the page.
-> bran_end
== bran_free
brannoc_npc: That’s… right. I’ll do the hinge on my way past.
In the morning the door is mended. It’s a better door than it was.
sill: See? Everyone gets to leave. That’s the whole trick.
-> bran_end
== bran_end
@time 0.3
@finish night
@start road
maeve: Marrowgate’s a day north if you dawdle. Here’s bread. Don’t trust anyone who compliments the bread.
@item meal 2
@act Act One | The Quiet Ward
-> end

== purse_cut
Marrowgate smells of salt, horse, and something sweet being used to cover something else.
A girl with a bow bumps your shoulder, apologises charmingly, and is gone. So is your purse.
[if in.brannoc] brannoc: That lass has just robbed you. I’d have said, but I was admiring how well she did it.
maelis: Left hand. She did it left-handed. Oh, she’s good.
@flag met_sera
@next road 2
-> end

== sera_caught
sera_npc: All right. All right! In my defence, you walk like someone who’s never been robbed.
sera_npc: Sera Quill. Here’s your purse. It’s lighter than it was. I was hungry, and the pie man was standing right there.
[if v.maelis>=3] maelis: Two of those three things are lies. The pie is real.
* “Keep it. You need it more than me. Eat something.” :: mercy 5 ; gold -20 ; bond sera 8 ; flag sera fed -> sera_fed
* “You’re wasted on purses. I need someone who can get into places.” :: ambition 4 ; order -3 ; bond sera 12 ; flag sera hired ; recruit sera -> sera_join
* “Teach me how you did that.” :: truth -2 ; order -4 ; bond sera 14 ; flag sera taught ; recruit sera -> sera_teach
* Call the guard. :: order 7 ; mercy -2 ; flag sera jailed ; gold 60 -> sera_jail
* “Who do you owe?” :: truth 5 ; bond sera 6 -> sera_owe
* “Run. I’ll count to ten.” :: mercy -3 ; order -3 ; voice dray 3 ; flag sera chased -> sera_run
== sera_owe
The charm stops like a shutter coming down.
sera_npc: …Who says I owe? Everyone says I owe. Fine. My brother’s in the doctor’s ward. It’s ten crowns a week to keep him in the good room.
sera_npc: I haven’t been let in to see him since autumn. They say he’s resting.
ithe: Nobody rests since autumn.
* “Then let’s go and see him.” :: mercy 5 ; truth 2 ; bond sera 10 ; flag seraBrother ; flag sera sworn ; recruit sera -> sera_join
* “I’ll ask. You stay out of sight.” :: order 2 ; mercy 2 ; bond sera 5 ; flag seraBrother ; flag sera asked -> sera_wait
== sera_fed
sera_npc: That’s… you’re not supposed to do that. That ruins it.
sera_npc: You know what, no. I don’t take charity. I’ll work it off. Try to stop me.
@recruit sera
-> sera_done
== sera_join
sera_npc: You had me at “places.” I get a third. A quarter. I get to complain. Deal.
-> sera_done
== sera_teach
sera_npc: You bump with the shoulder you *don’t* use. Then you look sorry. Looking sorry’s the hard part, most people haven’t had practice.
sera_npc: You’re going to need supervision.
-> sera_done
== sera_wait
sera_npc: You’ll ask. And they’ll tell you he’s resting. Come and find me when you’re bored of that. I’ll be around, you won’t see me.
@flag seraLater
-> sera_done
== sera_jail
She does not run. She gives you one look as they take her arms, not even angry, only filing it away.
sera_npc: Ask the doctor about the good room. Go on. Ask what a third floor’s for in a building with two.
-> sera_done
== sera_run
She’s over the wall by four. You hear somebody’s washing go down with her, and laughing.
dray: Waste of a count.
-> sera_done
== sera_done
@finish road
@start ward
-> end

== morrow_meet
morrow_npc: You are tracking mud. No matter. You have come about the cloak. Everyone who has come about anything today has mentioned the cloak.
morrow_npc: I treat the Hollow-touched. Before they are quite empty there is an interval, about nine weeks. I keep them comfortable in it. In exchange, I learn.
* “Learn what?” :: truth 3 -> morrow_learn
* “Can they be cured?” :: mercy 3 -> morrow_cure
* “Who gave you the right?” :: order -3 ; mercy 1 -> morrow_right
== morrow_right
morrow_npc: No one. I looked about for a person who had it, and the room was empty.
-> morrow_learn
== morrow_cure
morrow_npc: One, so far. She is downstairs. She was gone for eleven days, and then she asked for soup. I have been trying to find out why ever since. I have used up a great deal of other people trying.
-> morrow_learn
== morrow_learn
morrow_npc: The emptiness is not a disease. It is a want with no one left inside to want it. That thing you wear is full of wants. I believe it leaks.
ithe: That is correct. I am sorry. That is quite correct.
kharuun: Do not apologise to doctors.
morrow_npc: I would very much like to have it for a week. Failing that, I would like you to hold a lamp and not shout. I am going to try again tonight.
[if in.sera&flag.seraBrother] sera: Ask him about Teo. Teo Quill. Ask him about the good room.
@next ward 1
@flag met_isolde
@toast You can listen at the cellar grate by the ward before deciding.
-> end

== ward_window
@flag wardWindow
Bars, and warm air, and rows of cots. Somebody is singing the same four notes, to teach them to somebody else.
A pale woman looks up at the grate. Her eyes have an ember in them, like a Hollow’s. Unlike a Hollow’s, they are annoyed.
isolde: If you’re here to be horrified, there’s a queue. If you’re here to help, I’m Isolde. I’m the one who came back.
isolde: Forty-three people down here. Nineteen still know their names. He writes everything down and he never raises his voice. I’d find it easier if he did.
* “Do you want to get out?” :: mercy 3 ; bond isolde 6 -> window_out
* “Is he right? Does it help anyone?” :: truth 5 ; bond isolde 8 -> window_right
* “What did you bring back with you?” :: ambition 3 ; bond isolde 2 -> window_back
[if flag.seraBrother] * “Is there a Teo Quill?” :: truth 3 ; mercy 2 -> window_teo
== window_out
isolde: I want to be asked upstairs, at a table, with a chair. But out would do.
-> window_end
== window_right
isolde: He bought four of them another month. He killed six finding out how. He’ll show you the column. It adds up. That’s what’s wrong with it.
-> window_end
== window_back
isolde: A dark that listens. It does what I ask, if I’m polite. You have six of them and you’re not even polite.
-> window_end
== window_teo
@flag teoKnown
isolde: Teo. Yes. Third row. He stopped in November. He used to talk about a sister who could steal the hat off a bishop.
isolde: He’s one of the ones we sing to. I don’t know if it helps. Don’t let anyone tell her he was resting.
-> window_end
== window_end
isolde: Whatever you’re going to do, do it tonight. And don’t let it be him who decides what it was.
-> end

== morrow_decide
morrow_npc: You have thought about it. People’s faces do something when they have. Well?
[if flag.teoKnown&in.sera] sera: You charged me ten crowns a week. Since *November*.
[if flag.teoKnown&in.sera] morrow_npc: It bought bandages. I did not think it would help you to know. I still do not.
* “Open the doors. All of them. They’re going home.” :: mercy 7 ; order -5 ; flag ward freed -> ward_free
* “Carry on, doctor. If it works, it’s worth it.” :: order 4 ; mercy -5 ; ambition 3 ; flag ward kept -> ward_keep
* “It carries on, but under me. Consent, chairs, bread. Every name on the door.” :: order 7 ; ambition 6 ; mercy 3 ; flag ward ruled -> ward_rule
* “I’ll give them peace. All of them. Then the building.” :: mercy -3 ; order 3 ; voice dray 4 ; flag ward burned -> ward_burn
* “I’m going to tell the whole town what’s in this cellar.” :: truth 9 ; order -2 ; flag ward told -> ward_tell
* “Try it on me. The cloak’s what leaks. Let me see if it can take some back.” :: mercy 6 ; ambition -4 ; truth 4 ; flag ward drew -> ward_draw
* Not yet. -> end

== ward_free
morrow_npc: Nineteen will reach a door they recognise. The other twenty-four will reach somebody else’s. You understand that?
oressa: He is not wrong. Open it anyway. And then walk with them.
morrow_npc: No. I am sorry. I have eleven years in that ledger and I am not going to let a kind person burn it down.
-> morrow_fight
== ward_burn
morrow_npc: You would call that mercy?
dray: I would.
morrow_npc: Then I have to stop you. I find I am quite relieved. It is so seldom clear.
-> morrow_fight
== morrow_fight
@flag morrowFight
@next ward 2
@boss morrow 22 344 14
-> end

== morrow_dead
@unflag morrowFight
@flag morrowGone
The doctor sits down against his own wall, takes out a pencil, notes the time, and dies before he can write down which day.
@gear ledger
? flag.ward=burned -> ward_ash
You go down with the keys. It takes most of the night. Some of them walk out holding hands, which nobody has told them to do.
[if in.brannoc] brannoc: Mind the step, love. There you are. Mind the step.
isolde: Nineteen. And I’ve told the others’ families myself. All twenty-four. Nobody hit me. I almost wish someone had.
isolde: I’d like to come with you. Not out of gratitude. You’re the only thing I’ve met that’s stranger than me, and I’m tired of being the interesting one.
-> isolde_ask
== ward_ash
@burn marrowgate
You sing with them until they are all asleep. Then you do what you said you would.
The fire is very bright. You can see it from Hollowmere, they tell you afterwards, as if you had asked.
dray: Forty-two. Clean. I’ve done worse for less.
oressa: I have nothing to say to you tonight.
A single figure is standing in the smoke where the cellar door was. Fire bends round her, as if it had been told to be polite.
isolde: You missed one. I was going to thank you, and then I was going to kill you, and I find I can’t hold on to either.
* “Come with me, then, until you can.” :: truth 3 ; bond isolde -10 ; flag isolde grudge ; recruit isolde -> ward_fin
* “Finish what you were going to say.” :: truth 4 ; bond isolde -4 -> isolde_say
* “You should have been asleep.” :: mercy -7 ; flag isolde gone -> isolde_gone
== isolde_say
isolde: Their names. I was going to say their names, and make you stand there. All forty-two.
It takes a while. You stand there.
isolde: …All right. All right. You stayed for the whole list.
@flag isolde grudge
@recruit isolde
-> ward_fin
== isolde_gone
She nods, as if you had confirmed something. The smoke closes. When it opens there is nobody there, and it is suddenly rather cold.
-> ward_fin

== ward_keep
morrow_npc: Thank you. Nobody has ever said that to me. I had stopped listening for it.
You hold the lamp. You do not shout. At four in the morning a man named Corin opens his eyes and asks what day it is. At five, two others stop.
morrow_npc: Three for two. It is getting better.
kharuun: That is the arithmetic of anyone who has ever built anything.
[if in.sera] sera: I’m going to be sick. No, don’t. Don’t touch me.
[if in.sera] @bond sera -12
[if in.brannoc] @bond brannoc -12
@gear ledger
isolde: You held the lamp. I watched you. You had a good steady hand.
isolde: He’s letting me go. He says he’s learned what he can from me. I’ll walk with you as far as I can stand it, because I want to see what you turn into. Somebody should be taking notes.
@bond isolde -6
-> isolde_ask

== ward_rule
morrow_npc: You propose to… run it.
you: Somebody has to be answerable. You’ve been answerable to a book.
morrow_npc: That is the most sensible unkind thing anyone has said to me. Very well. Chairs.
kharuun: Your first building. I remember mine. It was also full of people who would rather have been elsewhere.
@gold 150
@gilt 10 First holding
isolde: You asked their names. You wrote them on the door yourself, and you spelled Ysmay right. I can’t decide whether you’re decent or just thorough.
-> isolde_ask

== ward_tell
You stand on the edge of the statue and say it. All of it. The cots, the column that adds up, the third floor.
ithe: Louder on the numbers.
It is a very quiet crowd, and then it isn’t. By midnight the doors are open and the doctor is in a cell for his own protection. By morning, three families have brought their dead back and asked if he would please try again.
morrow_npc: You told the truth. I hope you will stay and look at what it does.
@flag morrowGone
@gear ledger
isolde: Every person in that square looked at me. For once I didn’t mind it. You’d said my name first.
@bond isolde 8
-> isolde_ask

== ward_draw
morrow_npc: That could empty you.
sill: You could also just not.
oressa: Hush. Let them.
You sit down between two cots and open the Mantle like a door. What comes in is not pain. It is wanting. Someone’s bread, someone’s mother, someone’s Tuesday. Forty-three people’s worth.
@sfx choir
@shake
When you can see again, seven of them are sitting up, and you cannot remember the taste of turnips.
@flag lostTurnips
@voice oressa 6
@stat 2
morrow_npc: Seven. In one night. I have had eleven years, and I got one.
He closes the ledger, and gives it to you, and does not seem to know what to do with his hands.
@gear ledger
isolde: You took it out of them and into you. Do you know how stupid that is? I’m coming with you. Somebody has to check whether you’re still in there.
@bond isolde 14
-> isolde_ask

== isolde_ask
* “Come with me.” :: bond isolde 6 ; flag isolde came ; recruit isolde -> ward_fin
* “I travel lighter than that. Stay, and look after them.” :: order 2 ; flag isolde stayed ; flag isoldeWaits -> ward_stay
== ward_stay
isolde: Someone ought to. If you change your mind, I’ll be by the ward door, frightening people.
-> ward_fin
== ward_fin
? flag.sera=asked -> ward_sera
? flag.sera=jailed -> ward_sera
-> ward_fin2
== ward_sera
sera: You asked about the good room, then. I heard. The whole town heard something.
[if flag.sera=jailed] sera: Halloran let me out. She said you’d want to say sorry. Then she laughed.
[if flag.teoKnown] sera: Isolde told me about Teo. November. I’d been buying him oranges.
* “Come with us.” :: mercy 2 ; bond sera 4 ; recruit sera -> ward_fin2
* “I’m sorry about your brother.” :: mercy 4 ; truth 2 ; bond sera 10 ; recruit sera -> ward_fin2
* “We’re even, then.” :: mercy -4 ; flag sera gone -> ward_fin2
== ward_fin2
@finish ward
@start keep
aldric: …is it him…
A voice, not one of the six, and not from the cloak. It comes from the east, low down, through stone.
oressa: Oh. Oh, Aldric. You’re still there?
-> end

== isolde_waits
isolde_npc: Still frightening people. I’m getting good at it. Do you want me along?
* “Yes.” :: recruit isolde ; unflag isoldeWaits ; bond isolde 4 -> end
* “Not today.” -> end

== keep_start
halloran: You’re the ward business. I’d thank you or hang you, but I haven’t the staff. Sit.
halloran: The Sunken Keep. Thirty years ago the last bearer went in there with one knight, a man named Aldric, and the ground closed over it. Every spring Thorne’s people send down a digging levy. None of them come up.
[if flag.levy=gave] halloran: The last lot had a boy with them. Marsh, I think. Nice manners.
[if flag.levy=walked] halloran: The last lot were from your way. Hollowmere. Five of them.
ithe: The last bearer had a name. I notice she has not said it. I notice none of us have, either.
* “Who was the last bearer?” :: truth 4 -> keep_who
* “What does Thorne want down there?” :: truth 2 ; order 1 -> keep_thorne
* “Just tell me where the door is.” :: truth -1 ; ambition 2 -> keep_door
== keep_who
halloran: I was nine. He came through this gate on foot. He stopped to fix my shoe. That’s all I have, and I have been asked by professionals.
-> keep_door
== keep_thorne
halloran: He was the bearer’s friend. Cassivar Thorne, when he was nobody’s Marshal. I think he wants to be told it wasn’t his fault. I think a great many people have died of that.
-> keep_door
== keep_door
halloran: East road, past Rook’s Rest. The door’s tied shut with thread nobody can cut. It let go of its knot last night, about the time you came through my gate.
halloran: Aldric was the best sword in the Vale when he was alive and sane. You’ll want to be a good deal stronger than you are. There’s work in this town. Do some.
@next keep 1
-> end

== aldric_end
The old knight is on his knees, and his face has come back. He looks at your shoulders, and then, with enormous courtesy, at you.
aldric: You’re not him. No. I’m so sorry. I’ve been… I think I’ve been unwell.
aldric: He told me to keep it from anyone who wanted it. So I did. Then he took it off, and went for a walk, and he said, “Don’t wait up.”
oressa: He was so tired, Aldric. We all heard him. We told him to rest. I told him.
* “You can stand down, sir. You kept it.” :: mercy 6 ; order 2 ; flag aldric relieved -> ald_a
* “Where did he go?” :: truth 6 ; voice ithe 4 -> ald_b
* “You killed every levy they sent down here.” :: truth 5 ; mercy 1 ; order 3 ; flag aldric told -> ald_c
* “Kneel properly. You have a new bearer.” :: ambition 9 ; order 3 ; mercy -3 ; voice kharuun 5 ; flag aldric sworn -> ald_d
* Lie. “He sent me. He says thank you.” :: truth -7 ; mercy 5 ; voice maelis 5 ; flag aldric lied -> ald_e
* Say nothing, and end it. :: mercy -2 ; order 1 ; voice dray 3 ; flag aldric ended -> ald_f
== ald_a
aldric: Did I? Good. Good. I wasn’t sure anyone would come and say.
-> ald_g
== ald_b
aldric: Up. Out. A field with shields in it. He was carrying something in his helmet, he was being so careful with it.
ithe: …Page two hundred and six. I would like you to remember that I tried to tell you.
@flag clueHelmet
-> ald_g
== ald_c
aldric: Did I. Yes. They had lanterns. I thought it was him, every time. I thought it was him coming back.
aldric: Write that down somewhere, would you? All of it. I don’t want to be a song.
-> ald_g
== ald_d
He does. It takes him a long time, and it is horrible, and it is perfect.
kharuun: Now *that* is loyalty. It outlasts the man. Remember how it’s made.
-> ald_g
== ald_e
You see thirty years go out of his shoulders.
aldric: He would. He always said thank you. It was the most irritating thing about him.
maelis: That’s the best thing you’ll do this year. Don’t let the Witness tell you otherwise.
-> ald_g
== ald_f
He sees it coming, and lifts his chin for you, to make it easier.
-> ald_g
== ald_g
Then the armour is only armour, and very clean.
@next keep 2
[if flag.levy=gave|flag.levy=walked] In the last cell there are five people, thin and filthy and alive, who had the sense to put their lanterns out. One of them is Pell.
[if flag.levy=gave|flag.levy=walked] @flag pellFound
[if flag.pellFound] @unflag pellGone
[if flag.levy=gave] pell: I thought it’d be you, in the end. I don’t know if I’m pleased.
[if flag.levy=walked] pell: Took you long enough. Were there turnips?
@codex aldric
-> end

== corvane_gate
@flag corvaneMet2
@unflag corvaneWait
There are forty Concord soldiers outside the Keep, in very good order, and one captain in front of them who has not slept.
corvane: Bearer. I have orders from the High Marshal. The Mantle, on a cart, and you in it or not in it.
[if flag.levy=lied] corvane: I did confirm that writ, by the way. The clerk’s handwriting is beautiful.
[if flag.levy=fought] corvane: You could have killed three of mine in Hollowmere. You did not. I put that in a different report.
[if flag.levy=paid] corvane: You paid that levy in small coin. I counted it twice. I kept one.
[if flag.levy=commanded] corvane: Harl still talks about it. The kneeling. I have had to separate him from the others.
[if flag.levy=offered] corvane: You never reported to the muster. I marked you as late. I have marked you as late every week.
[if flag.levy=gave] corvane: You gave me a boy as though he were change. I took him. I think about which of us that is worse for.
[if flag.levy=walked] corvane: You went in to supper. I saw you through the window. I have wondered what you had.
corvane: I have signed one hundred and twelve levies. I went down that hole this morning while you were below, and I counted boots. I would like someone to tell me what I have been doing.
* Fight her. Alone, in front of them all. :: order 2 ; ambition 3 ; mercy -1 -> corv_fight
* “You’ve been feeding a grave. Stop.” :: truth 7 ; mercy 3 ; bond corvane 12 ; flag corvane turned -> corv_turn
* “Work for me. I’ll give you orders worth signing.” :: ambition 7 ; order 6 ; bond corvane 14 ; flag corvane sworn -> corv_sworn
* “Take me to Thorne, then. I’ve a few things to ask him.” :: truth 3 ; order 3 ; ambition -2 ; flag corvane escort -> corv_escort
* “The Mantle’s down there. On Aldric. Go and get it.” (It is on your back, folded.) :: truth -9 ; voice maelis 5 ; flag corvane fooled -> corv_fool
* [if v.sill>=8] “You could just go home. You’re allowed.” :: order -6 ; mercy 3 ; ambition -3 ; flag corvane left -> corv_left

== corv_fight
corvane: Good. Yes. I’d hoped you would. Harl, if I lose, you all go home. That’s an order, write it down.
@flag corvaneFight
@boss corvane 236 552 46
-> end
== corvane_beaten
@unflag corvaneFight
She’s on one knee with your weapon at her collar and an expression of real professional interest.
corvane: Wide on the left. I’ve told recruits about that for nine years.
* Give her your hand. :: mercy 6 ; bond corvane 16 ; flag corvane turned -> corv_hand
* “Swear to me.” :: ambition 6 ; order 5 ; bond corvane 10 ; flag corvane sworn -> corv_sworn
* “Go. Tell Thorne I’m coming.” :: ambition 4 ; order -1 ; flag corvane messenger -> corv_msg
* Take her sword, and her cloak, and send her back on foot. :: mercy -5 ; ambition 4 ; flag corvane shamed ; gold 400 -> corv_shame
* End it. :: mercy -9 ; order -2 ; voice dray 7 ; flag corvane dead -> corv_dead
== corv_hand
corvane: You know they’ll hang me for taking this.
She takes it.
@recruit corvane
-> act_end
== corv_turn
Forty soldiers hear her take off the captain’s chain. It makes a small sound on the grass.
corvane: One hundred and twelve. I shall want to visit all of them. You’re going the right way, I think. I’ll carry my own bag.
@recruit corvane
-> act_end
== corv_sworn
corvane: That is a dangerous thing to say to someone who has been waiting to hear it. Very well. Orders?
kharuun: And that is how it starts. One good officer. After that it is only logistics.
@recruit corvane
-> act_end
== corv_escort
corvane: Nobody has ever *asked* to see him. He’ll be insufferable. Not on a cart, then. When you’re ready, come to Ironhold and give my name.
-> act_end
== corv_fool
corvane: Down there.
you: On Aldric.
maelis: Don’t smile. Don’t smile. Oh, *beautiful*.
Forty soldiers go down with ropes. You are three hills away before one of them thinks to ask what you were wearing.
-> act_end
== corv_left
She looks at the road for a while. She looks at it the way you look at a word you have forgotten how to spell.
corvane: Harl. You have the company. I’m going to… I’m going for a walk.
sill: There she goes. Isn’t that lovely? Nobody ever thinks of it.
-> act_end
== corv_msg
corvane: I’ll use your exact words. He collects them.
-> act_end
== corv_shame
Nobody laughs. You had rather thought somebody would.
-> act_end
== corv_dead
She has time to say one word, and it is a village’s name.
Behind you forty people put their weapons down, very slowly, the way one does around an animal.
[if in.brannoc] brannoc: She’d stopped. She’d *stopped*, {name}.
[if in.brannoc] @bond brannoc -18
[if in.isolde] @bond isolde -10
[if in.sera] @bond sera -8
-> act_end

== act_end
@finish keep
@act End of Act One | The threads you have pulled
[if flag.foundHow=covered] You covered a dead man with your coat before you took his.
[if flag.foundHow=robbed] You took a dead man’s purse, and then his cloak took you.
[if flag.foundHow=sat] You kept a dead man company, and left with something of his.
[if flag.foundHow=refused] You refused the Mantle, and it came anyway.
[if flag.levy=paid] Hollowmere is paid up until spring.
[if flag.levy=fought] Hollowmere has one month before somebody reads a report closely.
[if flag.levy=lied] There is an office in Ironhold with a very good forged writ in it, and your description.
[if flag.levy=offered] Four people from Hollowmere are listed as sick. They feel fine.
[if flag.levy=commanded] A soldier named Harl tells people he knelt. They ask what it was like.
[if flag.levy=gave] Pell is home. He does not come by for supper.
[if flag.levy=walked] Five people came home to Hollowmere on their own feet. They remember who had supper.
[if flag.ward=freed] Nineteen people in Marrowgate woke up in their own beds.
[if flag.ward=burned] There is a black square in Marrowgate where nobody will build.
[if flag.ward=kept] The doctor’s column is still adding up.
[if flag.ward=ruled] There is a house in Marrowgate with your name on the lease and forty-three on the door.
[if flag.ward=told] Marrowgate knows what it did not ask. It is having trouble sleeping.
[if flag.ward=drew] Seven people are alive who should not be, and you have forgotten the taste of something.
[if flag.corvane=dead] Forty soldiers saw how it ended. By now, so has everyone they drink with.
[if flag.clueHelmet] The last bearer carried something out to a field of shields, in his helmet, very carefully.
[if voice.oressa] oressa: You keep standing in doorways. I ought to tell you to stop. I am so proud I could scream.
[if voice.kharuun] kharuun: They are saying your name in three towns. It is a small number. Let us make it larger.
[if voice.sill] sill: There’s a road north and a road east and one that isn’t on any map. Pick whichever’s got the best sky.
[if voice.maelis] maelis: Half of them think you’re a saint, and the other half owe you money. Darling, you’re a natural.
[if voice.dray] dray: You’ve stopped flinching. Noticed that? I noticed that.
[if voice.ithe] ithe: You ask one more question than people like. Good. Mine killed me, but it was a very good question.
North, the Loom stands against the sky like something that has not decided to fall. For a moment, under the six of them, there is a seventh voice. It sounds like you, if you were very old.
first: …oh. it’s a nobody. good.
And in Ironhold, a man who once had a friend reads a report twice, folds it, and asks for his horse.
@start roads
@gilt 30 Act One complete
@save
-> end

== tip_awaken
ithe: Level twenty-five. There is a threshold in people, about there. Most never notice. You are standing in yours.
kharuun: Open the menu. Awakening. Choose what you are going to be, before somebody chooses it for you.
-> end
`;
