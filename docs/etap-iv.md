# Etap IV — rozbudowa funkcji aplikacji

## Wybrany proces

Punktem wyjścia jest proces konta użytkownika dostępny po rejestracji i logowaniu.

## Dwie nowe funkcje i reguły

1. **Edycja profilu** — zalogowana osoba może zmienić imię i nazwisko oraz adres e-mail. Serwer waliduje pola i odrzuca adres przypisany już do innego konta. Po sukcesie nowe dane są pokazywane w aplikacji i zwracane przy ponownym pobraniu sesji.
2. **Zmiana hasła** — zalogowana osoba podaje obecne i nowe hasło. Serwer zapisuje nowy hash tylko po potwierdzeniu obecnego hasła. Nowe hasło musi mieć co najmniej 10 znaków, mieścić się w limicie bcrypt 72 bajtów i różnić się od obecnego.

Obie operacje wymagają aktywnej sesji. Błędne dane, zajęty adres lub błędne obecne hasło powodują odrzucenie zapisu z konkretnym komunikatem. W takim przypadku dotychczasowe dane konta pozostają zapisane.

## Ręczne testy

Uruchom aplikację z prawidłowym połączeniem MongoDB (`npm run dev`) i zaloguj się na konto testowe. Zapisz faktyczny komunikat oraz stan strony po każdym kroku. Wiersze „Rzeczywisty wynik” pozostają do uzupełnienia po wykonaniu testów w działającej aplikacji.

| Co sprawdzam? | Jakie kroki wykonuję? | Oczekiwany wynik | Rzeczywisty wynik |
| --- | --- | --- | --- |
| Zapis profilu (funkcja 1) | W „Ustawienia konta” zmieniam imię lub e-mail na poprawną, wolną wartość i zapisuję. | Pojawia się potwierdzenie; nowe dane są widoczne na stronie konta. | Do uzupełnienia po teście. |
| Zmiana hasła (funkcja 2) | Podaję prawidłowe obecne hasło i nowe hasło o długości co najmniej 10 znaków; zapisuję. | Pojawia się potwierdzenie zmiany hasła. | Do uzupełnienia po teście. |
| Odrzucenie niedozwolonej operacji | Podaję błędne obecne hasło i poprawne nowe hasło; próbuję zapisać. | Serwer odrzuca operację z komunikatem o nieprawidłowym obecnym haśle; hasło nie ulega zmianie. | Do uzupełnienia po teście. |
| Trwałość po odświeżeniu | Po poprawnym zapisaniu profilu odświeżam `/konto`. | Zmienione imię i e-mail nadal są widoczne po ponownym pobraniu sesji. | Do uzupełnienia po teście. |

## Zrzuty ekranu do sprawozdania

Po ręcznym uruchomieniu projektu wykonaj zrzuty pokazujące: zapisane dane profilu, potwierdzenie zmiany hasła oraz komunikat po podaniu błędnego obecnego hasła. Nie dodano zrzutów, ponieważ wymagają konta i działającego połączenia z bazą danych.
