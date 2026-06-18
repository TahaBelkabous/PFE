<?php

namespace App\Http\Controllers\Concerns;

use App\Models\Medecin;
use App\Models\User;

trait EnrichesMedecinUser
{
    protected function userPayload(User $user): array
    {
        $data = $user->toArray();

        if ($user->role === 'medecin') {
            $data['medecin_profile_id'] = Medecin::where('user_id', $user->id)->value('id');
        }

        return $data;
    }
}
